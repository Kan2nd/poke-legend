// The battlefield, built from FireRed map tiles: painted ground, raised ledges with cliff
// faces and ramps, pools, tall grass that stands up and sways, and walls of trees.
// Things that stand up are drawn back to front by `renderOrder` (1000 + z * 100), the
// same order the Pokemon use, so they pass in front of and behind each other correctly.
import * as THREE from 'three';
import { THEMES, LAYOUTS } from './content/themes.js';
import { square, stamp, cutOut, trimBelow } from './tiles.js';
import { PIXEL } from './sprites.js';
import { BOUNDS } from './bounds.js';
import { createTerrain } from './terrain.js';
import { sceneLayout, practiceLayout } from './content/scenes.js';
import { LEVELS } from './content/index.js';
import { corridor, openingsOf, along } from './content/routes.js';
import { decorPicture } from './pictures.js';
import { DECOR } from './content/decor.js';
import { drawPicture } from './pixelart.js';
import { paintPath } from './paths.js';
import { shoreArt } from './shore.js';
import { backdropMeshes, BACKDROP_OF, driftOffset } from './backdrop.js';
import { hasHorizon, HAZE } from './horizon.js';

export { BOUNDS };

const TILE = 16 * PIXEL; // one map square in world units, the same pixel size as the sprites
// A plain field (training, the tutorial) is crossed from left to right.
const PLAIN_ROAD = { entry: 'W', exit: 'E', openings: openingsOf(Array.from({ length: 10 }, (_, j) => (j === 4 || j === 5 ? '================' : '................'))) };
const COLUMNS = 50;
const ROWS = 46;
const REACH = 46; // how far sideways the walls of trees run, in world units
// Where the walls start beside and in front of the field: a little ground is left between them and
// the field, so it does not feel hemmed in.
const WALL_X = 11.6;
const WALL_FRONT = 11.2;
const FAR = 20; // and how far back; the painted backdrop stands just behind
// On an open field (one with a sky, horizon.js) the ground stops here, just behind the buildings at
// the back, and the sky canvas shows above that line.
export const HORIZON_Z = -7.0;
const SKY_ROOM = -15.5; // the camera keeps the ground up to here in view on an open field
const SKY_OVER = 3.2; // and this much sky over the tops of the things behind the field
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

const TREE_SQUARES = new Set(['[[14,15],[30,31],[38,39]]', '[[648,649,650],[656,657,658],[664,665,666],[672,673,674],[675,676,677]]', '[[14,15],[198,199],[22,23]]']);

// The boards of a bridge or pier: two rows of three map squares.
const PLANKS = [[445, 446, 447], [453, 454, 455]];

// The outlines of the boxes the things stand in, for laying a field out (dev mode, key B).
const BOX_COLORS = { building: '#ff2d2d', backdrop: '#ff9d1e', tree: '#17b83c', wall: '#0b6b24', rock: '#ffe11e', solid: '#b84dff', sign: '#ffffff', prop: '#22d8ff', field: '#000000' };
function boxLines(boxes, heightAt) {
  const points = [];
  const colors = [];
  const color = new THREE.Color();
  for (const box of [...boxes, { ...BOUNDS, x0: BOUNDS.minX, x1: BOUNDS.maxX, z0: BOUNDS.minZ, z1: BOUNDS.maxZ, kind: 'field' }]) {
    const y = heightAt((box.x0 + box.x1) / 2, (box.z0 + box.z1) / 2) + 0.05;
    const corners = [[box.x0, box.z0], [box.x1, box.z0], [box.x1, box.z1], [box.x0, box.z1]];
    color.set(BOX_COLORS[box.kind] ?? '#ffffff');
    corners.forEach((from, i) => {
      const to = corners[(i + 1) % 4];
      points.push(from[0], y, from[1], to[0], y, to[1]);
      colors.push(color.r, color.g, color.b, color.r, color.g, color.b);
    });
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const lines = new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ vertexColors: true, depthTest: false, depthWrite: false, transparent: true }));
  lines.renderOrder = 5000;
  return lines;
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

function buildScenery(theme, layout, seed, look, horizon = null) {
  const random = seeded(seed);
  const group = new THREE.Group();
  const set = theme.set ?? 'general';
  const terrain = createTerrain(theme, layout);
  const worldX = (c) => (c - COLUMNS / 2 + 0.5) * TILE;
  const worldZ = (r) => (r - ROWS / 2 + 0.5) * TILE;
  const px = (x) => x / PIXEL + (COLUMNS * 16) / 2; // world to ground-picture pixels
  const pz = (z) => z / PIXEL + (ROWS * 16) / 2;
  const inArea = (x, z, a) => x >= a.x0 && x <= a.x1 && z >= a.z0 && z <= a.z1;
  // The square of the field a ground square is, as "column,row" (see content/scenes.js).
  const fieldKey = (c, r) => `${c - COLUMNS / 2},${r - ROWS / 2}`;
  // A drawn map says which squares are road; outside the field each opening's road carries on.
  const roads = Object.values(layout.openings ?? {}).map((o) => corridor(o));
  const onPath = (c, r) => {
    if (!layout.drawn) return Boolean(theme.path) && Math.abs(worldZ(r) - pathZ(layout.path, worldX(c))) < 1.6;
    const column = c - COLUMNS / 2;
    const row = r - ROWS / 2;
    if (column < -8 || column > 7 || row < -5 || row > 4) return roads.some((road) => inArea(worldX(c), worldZ(r), road));
    return layout.paths.has(`${column},${row}`);
  };
  const inSea = (x, z) => (theme.water ?? []).some(([x0, z0, x1, z1]) => x >= x0 && x <= x1 && z >= z0 && z <= z1);
  const inWater = terrain.seaAt; // the sea, less the plots of whatever stands in it
  const disposable = [];

  // ---- what stands where: planned first, so the grass can keep clear of it ---------
  // Walls of trees (or rock) behind, beside and in front of the field.
  const { wall } = theme;
  const walls = [];
  if (wall) {
    const stepX = wall.rows[0].length * TILE;
    const stepZ = wall.gap ?? TILE * 1.7;
    const plant = (x, z) => {
      if (horizon !== null && z < horizon + 0.15) return; // nothing past the sky line
      if (inSea(x, z)) return; // no trees on a building's plot either
      if (!layout.drawn && theme.path && Math.abs(z - pathZ(layout.path, x)) < 2.4) return; // keep the way open (a drawn field's roads are kept by terrain.border)
      if (random() < (wall.skip ?? 0)) return;
      const at = x + (random() - 0.5) * 0.15;
      if (terrain.border(at, z, wall.rows)) walls.push({ x: at, z });
    };
    // The wall runs well past the picture's edge on every side, so a wide or tall window never
    // shows where it ends; the painted backdrop (backdrop.js) stands behind the last row.
    const rowsBack = Math.ceil((FAR - 7.2) / stepZ);
    for (let row = 0; row < rowsBack; row++) {
      for (let x = -REACH; x <= REACH; x += stepX) plant(x + (row % 2) * stepX / 2, -7.2 - row * stepZ);
    }
    // an open field: one row of trees stands on the sky line beside the field, against the sky
    // down the sides, each step along shifted by half so the trees do not pile in columns
    const columns = Math.ceil((REACH - WALL_X) / stepX);
    for (let column = 0; column < columns; column++) {
      let step = 0;
      for (let z = -5.5; z <= 22; z += stepZ, step++) {
        const shift = (step % 2) * stepX / 2;
        plant(-WALL_X - column * stepX - shift, z);
        plant(WALL_X + column * stepX + shift, z);
      }
    }
    // in front of the field: between the two side walls, row after row
    let front = 0;
    for (let z = WALL_FRONT; z <= 22; z += stepZ, front++) {
      for (let x = -9; x <= 9; x += stepX) plant(x + (front % 2) * stepX / 2, z);
    }
  }
  // Scattered objects, kept off the middle of the field; one with no room is left out.
  const props = [];
  // A drawn field was laid out with care: strewing things round it would only litter it.
  for (const prop of layout.drawn ? [] : theme.props ?? []) {
    for (let i = 0; i < prop.count; i++) {
      const [x, z] = layout.spots[(i + prop.offset) % layout.spots.length];
      const jx = x + (random() - 0.5) * 1.2;
      const jz = z + (random() - 0.5) * 0.8;
      const spot = terrain.settle(jx, jz, prop.rows, (sx, sz) => !inWater(sx, sz));
      if (spot) props.push({ rows: prop.rows, x: spot[0], z: spot[1], flip: random() > 0.5 });
    }
  }

  // ---- the ground, painted square by square -------------------------------
  const canvas = document.createElement('canvas');
  canvas.width = COLUMNS * 16;
  canvas.height = ROWS * 16;
  const ctx = canvas.getContext('2d');
  const paint = (number, c, r) => ctx.drawImage(square(number, set), c * 16, r * 16);
  const pick = (list) => list[Math.floor(random() * list.length)];
  const water = [];
  const frozen = [];
  const blooms = []; // flowers and pebbles: [square, column, row], painted once all else stands
  const grass = new Set(); // map squares of tall grass
  const way = new Set(); // map squares of the path, painted together afterwards

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLUMNS; c++) {
      const x = worldX(c);
      const z = worldZ(r);
      paint(random() < 0.86 ? theme.ground[0] : pick(theme.ground), c, r);
      if (inWater(x, z) || terrain.inPool(x, z)) {
        if (theme.quay) paint(theme.waterSquare, c, r); // (the rest get their shores below)
        water.push([c, r]);
        continue;
      }
      if (layout.planks?.has(fieldKey(c, r))) {
        paint((theme.planks ?? PLANKS)[r % 2][c % 3], c, r);
        continue;
      }
      if (layout.ice?.has(fieldKey(c, r))) {
        frozen.push([c, r]); // painted with its edges below
        continue;
      }
      if (theme.tall && layout.patches.some((p) => inArea(x, z, p)) && !terrain.bare(x, z)) {
        grass.add(`${c},${r}`);
        continue;
      }
      if (onPath(c, r)) {
        way.add(`${c},${r}`);
        continue;
      }
      if (layout.blooms?.has(fieldKey(c, r))) blooms.push([theme.bloom ?? 4, c, r]);
      else if (theme.flowers && random() < theme.flowerRate) blooms.push([pick(theme.flowers), c, r]);
      if (theme.pebbles && random() < 0.025) blooms.push([pick(theme.pebbles), c, r]);
    }
  }
  // A cave or mountain has no path squares of its own: its road is ground worn a shade lighter or darker.
  function paintTrail(cells) {
    for (const key of cells) {
      const [c, r] = key.split(',').map(Number);
      ctx.fillStyle = theme.trail;
      ctx.fillRect(c * 16, r * 16, 16, 16);
      ctx.fillStyle = '#00000050';
      if (!cells.has(`${c},${r - 1}`)) ctx.fillRect(c * 16, r * 16, 16, 1);
      if (!cells.has(`${c},${r + 1}`)) ctx.fillRect(c * 16, r * 16 + 15, 16, 1);
      if (!cells.has(`${c - 1},${r}`)) ctx.fillRect(c * 16, r * 16, 1, 16);
      if (!cells.has(`${c + 1},${r}`)) ctx.fillRect(c * 16 + 15, r * 16, 1, 16);
    }
  }
  // Where a path meets a bridge or the water it has no rim, so those squares count as path too.
  if (way.size) {
    const joined = new Set(way);
    for (const [c, r] of water) if (onPath(c, r)) joined.add(`${c},${r}`);
    if (theme.path) paintPath(ctx, joined, theme.path, set, theme.ground[0]);
    else paintTrail(joined);
    if (theme.quay) for (const [c, r] of water) paint(theme.waterSquare, c, r);
  }
  // Water and lava with FireRed's rocky shores (a quay has its stone edges instead). Water runs
  // on under a bridge, so planks are not a shore.
  const soaked = new Set(water.map(([c, r]) => `${c},${r}`));
  const wet = (c, r) => c < 0 || r < 0 || c >= COLUMNS || r >= ROWS || soaked.has(`${c},${r}`) || Boolean(layout.planks?.has(fieldKey(c, r)));
  const shores = theme.quay || !water.length ? null : shoreArt({
    ctx, water, wet, random,
    kind: theme.pools === 'lava' ? 'lava' : 'water',
    tint: theme.waterTint ?? null,
    under: () => square(theme.ground[0], set),
    // clusters of rock stand in the open sea, well away from the field
    rocky: (c, r) => theme.pools !== 'lava' && inWater(worldX(c), worldZ(r)) && (Math.abs(worldX(c)) > BOUNDS.maxX + 0.5 || Math.abs(worldZ(r)) > 6),
  });

  if (frozen.length) {
    const iced = new Set(frozen.map(([c, r]) => `${c},${r}`));
    shoreArt({ ctx, water: frozen, wet: (c, r) => iced.has(`${c},${r}`), random, kind: 'ice', under: () => square(theme.ground[0], set) });
    ctx.fillStyle = '#ffffffd0';
    for (const [c, r] of frozen) {
      const glint = 2 + Math.floor(random() * 9);
      for (let i = 0; i < 4; i++) ctx.fillRect(c * 16 + glint + i, r * 16 + 12 - i - Math.floor(random() * 3), 1, 1);
    }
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
  const footings = []; // buildings: their shadow is drawn along their own base

  const groundMap = mapTexture(canvas);
  const groundMaterial = new THREE.MeshStandardMaterial({ map: groundMap, roughness: 1 });
  const back = horizon ?? -(ROWS * TILE) / 2;
  const groundGeometry = new THREE.PlaneGeometry(COLUMNS * TILE, (ROWS * TILE) / 2 - back);
  groundGeometry.rotateX(-Math.PI / 2);
  groundGeometry.translate(0, 0, (back + (ROWS * TILE) / 2) / 2);
  { // the painted picture keeps its place on what is left of the ground
    const uv = groundGeometry.attributes.uv;
    const pos = groundGeometry.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / (COLUMNS * TILE) + 0.5, 0.5 - pos.getZ(i) / (ROWS * TILE));
  }
  const ground = new THREE.Mesh(groundGeometry, groundMaterial);
  group.add(ground);
  disposable.push(ground.geometry, groundMaterial, groundMap);

  // Past the painted ground the same square carries on, so nothing beyond it is ever bare.
  const skirtSquare = theme.water && !theme.quay && theme.waterSquare !== undefined ? theme.waterSquare : theme.ground[0];
  const skirtMap = mapTexture(square(skirtSquare, set));
  skirtMap.wrapS = skirtMap.wrapT = THREE.RepeatWrapping;
  skirtMap.repeat.set(320 / TILE, 320 / TILE);
  const skirtMaterial = new THREE.MeshStandardMaterial({ map: skirtMap, roughness: 1, color: '#c8c8c8' });
  const skirtBack = horizon ?? -160;
  const skirtGeometry = new THREE.PlaneGeometry(320, 160 - skirtBack);
  skirtGeometry.rotateX(-Math.PI / 2);
  // (under a port's quays, whose water lies lower than the paving, it goes below that water)
  skirtGeometry.translate(0, -0.02 - (theme.quay ? theme.quay.depth + 0.1 : 0), (skirtBack + 160) / 2);
  const skirt = new THREE.Mesh(skirtGeometry, skirtMaterial);
  group.add(skirt);
  disposable.push(skirt.geometry, skirtMaterial, skirtMap);

  // The sky and the far ridge, standing behind the last row of the wall, with clouds that drift.
  // (An open field has the sky canvas instead.)
  const backdrop = horizon === null ? backdropMeshes(BACKDROP_OF[look] ?? 'hills', seed, PIXEL) : { meshes: [], maps: [], materials: [], geometry: null, clouds: null };
  if (backdrop.geometry) {
    const farGroup = new THREE.Group();
    farGroup.position.set(0, 0, -FAR - 1.4);
    farGroup.quaternion.copy(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), LEAN));
    backdrop.meshes.forEach((mesh) => farGroup.add(mesh));
    group.add(farGroup);
    disposable.push(backdrop.geometry, ...backdrop.maps, ...backdrop.materials);
  }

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
    const z0 = horizon === null ? t.z0 : Math.max(t.z0, horizon); // a ledge too stops at the sky line
    const depth = t.z1 - z0;
    const geometry = new THREE.PlaneGeometry(width, depth);
    geometry.rotateX(-Math.PI / 2);
    geometry.translate((t.x0 + t.x1) / 2, t.h, (z0 + t.z1) / 2);
    const top = new THREE.Mesh(groundPiece(t.x0, t.x1, z0, t.z1, geometry), topMaterial);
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
    // The sides stop where the wall behind the field begins, so they are never drawn across its trees.
    if (t.x0 > BOUNDS.minX) addFace(t.x0, t.x0 - (t.z1 + 6.6), t.z1, t.h, 'left');
    if (t.x1 < BOUNDS.maxX) addFace(t.x1, t.x1 + (t.z1 + 6.6), t.z1, t.h, 'right');
  }

  function canvasTextureFor(width, height, draw) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(width));
    c.height = height;
    draw(c.getContext('2d'), c.width, c.height);
    return mapTexture(c);
  }

  // ---- a quay: holes in the ground where the water is, the water below, walls between --
  let harbourFlow = null; // the water below the quay moves too
  function buildQuay() {
    const { depth } = theme.quay;
    const wet = new Set(water.map(([c, r]) => `${c},${r}`));
    const isWet = (c, r) => c < 0 || r < 0 || c >= COLUMNS || r >= ROWS || wet.has(`${c},${r}`);
    // the white edge along the top of the quay, cut from the town's own edge squares
    const south = square(605, set);
    const north = square(581, set);
    const east = square(572, set);
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLUMNS; c++) {
        if (isWet(c, r)) continue;
        if (isWet(c, r + 1)) ctx.drawImage(south, 0, 10, 16, 6, c * 16, r * 16 + 10, 16, 6);
        if (isWet(c, r - 1)) ctx.drawImage(north, 0, 0, 16, 6, c * 16, r * 16, 16, 6);
        if (isWet(c + 1, r)) ctx.drawImage(east, 10, 0, 6, 16, c * 16 + 10, r * 16, 6, 16);
        if (isWet(c - 1, r)) {
          ctx.save();
          ctx.translate(c * 16 + 6, r * 16);
          ctx.scale(-1, 1);
          ctx.drawImage(east, 10, 0, 6, 16, 0, 0, 6, 16);
          ctx.restore();
        }
      }
    }
    // the water, one level down, shaded where a wall stands over it
    const below = document.createElement('canvas');
    below.width = canvas.width;
    below.height = canvas.height;
    const paintBelow = below.getContext('2d');
    const surface = square(theme.waterSquare, set);
    const rolled = Object.assign(document.createElement('canvas'), { width: 16, height: 16 });
    const roll16 = rolled.getContext('2d');
    const paintSea = (tick) => {
      const sx = Math.floor(tick * 0.7) % 16;
      const sy = Math.floor(tick * 0.25) % 16;
      for (const dx of [sx - 16, sx]) for (const dy of [sy - 16, sy]) roll16.drawImage(surface, dx, dy);
      for (const [c, r] of water) {
        const x = c * 16;
        const y = r * 16;
        paintBelow.drawImage(rolled, x, y);
        const own = Math.abs((c * 73 + r * 151) % 97);
        const phase = (tick + own) % 36;
        if (phase < 5 && !(own % 3)) {
          paintBelow.fillStyle = '#ffffffe0';
          const reach = phase < 3 ? phase : 4 - phase;
          paintBelow.fillRect(x + 8 - reach, y + 9, reach * 2 + 1, 1);
        }
        paintBelow.fillStyle = '#10204066';
        if (!isWet(c, r - 1)) paintBelow.fillRect(x, y, 16, 9);
        if (!isWet(c - 1, r)) paintBelow.fillRect(x, y, 4, 16);
        if (!isWet(c + 1, r)) paintBelow.fillRect(x + 12, y, 4, 16);
        // water lapping at the foot of the wall
        if (!isWet(c, r - 1)) {
          paintBelow.fillStyle = '#e8f6ffb0';
          for (let i = 0; i < 16; i++) if ((i + Math.floor(tick / 2) + c * 3) % 9 < 5) paintBelow.fillRect(x + i, y + 9 + [0, 0, 1, 1][Math.floor(tick / 3 + c) % 4], 1, 1);
        }
      }
    };
    paintSea(0);
    for (const [c, r] of water) ctx.clearRect(c * 16, r * 16, 16, 16);
    groundMaterial.alphaTest = 0.5;
    const belowMap = mapTexture(below);
    let shown = 0;
    harbourFlow = (seconds) => {
      const tick = Math.floor(seconds * 10);
      if (tick === shown) return;
      shown = tick;
      paintSea(tick);
      belowMap.needsUpdate = true;
    };
    const belowMaterial = new THREE.MeshStandardMaterial({ map: belowMap, roughness: 1, alphaTest: 0.5 });
    const sea = new THREE.Mesh(ground.geometry, belowMaterial); // (the ground's shape is already laid flat)
    sea.position.y = -depth;
    group.add(sea);
    disposable.push(belowMap, belowMaterial);

    // blocks of stone: a light top course, then two courses with their joints, dark at the waterline
    const stone = canvasTextureFor(16, 10, (c2) => {
      c2.fillStyle = '#9d99b4';
      c2.fillRect(0, 0, 16, 10);
      c2.fillStyle = '#f4f4fc';
      c2.fillRect(0, 0, 16, 2);
      c2.fillStyle = '#c6c3d8';
      c2.fillRect(0, 2, 16, 1);
      c2.fillStyle = '#6c6888';
      c2.fillRect(0, 5, 16, 1);
      c2.fillRect(4, 2, 1, 3);
      c2.fillRect(12, 6, 1, 3);
      c2.fillStyle = '#3c3c68';
      c2.fillRect(0, 9, 16, 1);
    });
    const wallMaterial = new THREE.MeshStandardMaterial({ map: stone, roughness: 1, side: THREE.DoubleSide });
    const face = new THREE.PlaneGeometry(TILE, depth);
    disposable.push(stone, wallMaterial, face);
    // the side facing the camera, and the two sides; a side facing away is never seen
    const faces = [];
    for (const [c, r] of water) {
      const x = worldX(c);
      const z = worldZ(r);
      if (!isWet(c, r - 1)) faces.push({ x, z: z - TILE / 2, turn: 0 });
      if (!isWet(c - 1, r)) faces.push({ x: x - TILE / 2, z, turn: Math.PI / 2 });
      if (!isWet(c + 1, r)) faces.push({ x: x + TILE / 2, z, turn: -Math.PI / 2 });
    }
    const walls3d = new THREE.InstancedMesh(face, wallMaterial, faces.length);
    const spin = new THREE.Quaternion();
    faces.forEach((f, i) => {
      spin.setFromAxisAngle(new THREE.Vector3(0, 1, 0), f.turn);
      walls3d.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(f.x, -depth / 2, f.z), spin, new THREE.Vector3(1, 1, 1)));
    });
    group.add(walls3d);
  }

  // ---- things that stand up: one instanced mesh per picture ---------------------
  const cutouts = new Map();
  const art = (rows) => {
    const key = JSON.stringify(rows);
    // Boulders are drawn on sand in the games' map pictures: cut that away as well as grass.
    const behind = [...(theme.behind ?? [theme.ground[0]]), 1, ...(set === 'general' ? [220, 217] : [])];
    if (!cutouts.has(key)) cutouts.set(key, theme.clean ? trimBelow(stamp(rows, set)) : cutOut(stamp(rows, set), behind, set));
    return cutouts.get(key);
  };
  // A named thing from content/decor.js: cut from the map squares, or drawn by the game.
  const things = new Map();
  const thing = (name) => {
    if (!things.has(name)) things.set(name, decorPicture(name));
    return things.get(name);
  };
  const plantings = new Map(); // picture key -> { picture, spots }
  function place(key, picture, x, z, flip = false, sunk = 0) {
    if (!plantings.has(key)) plantings.set(key, { picture, spots: [] });
    plantings.get(key).spots.push({ x, z, flip, y: terrain.heightAt(x, z) - sunk });
    // The trees' squares carry their own shade; a second one underneath looks cut off.
    // So do a sheet's tall pictures (houses, trees): a soft shadow showing under a house's side
    // walls, behind its front step, makes it look as if it hovers.
    if (TREE_SQUARES.has(key) || sunk) return;
    if (picture.width > 40 && picture.height > 40) footings.push({ picture, x, z, flip });
    else if (!theme.clean || picture.height <= 40) shadowSpots.push({ x, z, w: picture.width * PIXEL * (picture.width > 40 ? 0.52 : 0.42), flat: picture.width > 40 });
  }
  const standing = (rows, x, z, { flip = false } = {}) => place(JSON.stringify(rows), art(rows), x, z, flip);

  for (const w of walls) standing(wall.rows, w.x, w.z);
  // An open field's far edge: clumps of bushes or rocks along the sky line, in two loose rows, so
  // the ground never ends in a ruler-straight cut against the sky. They leave room for what stands
  // behind the field (it stands there itself) and for a road going out at the top.
  if (horizon !== null && theme.rim) {
    const taken = terrain.behind.map((b) => ({ x: b.x, half: (thing(b.name).width * PIXEL) / 2 + 0.3 }));
    const clear = (x, z) => !taken.some((t) => Math.abs(t.x - x) < t.half)
      && !roads.some((road) => inArea(x, z, { x0: road.x0 - 0.7, x1: road.x1 + 0.7, z0: road.z0 - 1, z1: road.z1 + 1 }))
      && !inSea(x, z) && terrain.heightAt(x - 0.45, z) === terrain.heightAt(x + 0.45, z);
    for (let x = -REACH; x <= REACH;) {
      const clump = 2 + Math.floor(random() * 4);
      for (let i = 0; i < clump && x <= REACH; i++, x += TILE * (0.55 + random() * 0.25)) {
        const rows = theme.rim[Math.floor(random() * theme.rim.length)];
        const z = horizon + 0.18 + random() * 0.12;
        // a ledge that runs to the back ends in a full row of the wall's trees (or rocks), never a bare edge
        if (wall && terrain.heightAt(x, z) > 0.05) {
          const step = wall.rows[0].length * TILE;
          for (; x <= REACH && terrain.heightAt(x, z) > 0.05; x += step * 0.85) {
            if (clear(x, horizon + 0.25)) standing(wall.rows, x, horizon + 0.25, { flip: random() > 0.5 });
          }
          continue;
        }
        if (clear(x, z)) standing(rows, x, z, { flip: random() > 0.5 });
        if (random() < 0.35 && clear(x + TILE * 0.3, z + 0.45)) standing(rows, x + TILE * 0.3, z + 0.45 + random() * 0.15, { flip: random() > 0.5 });
      }
      x += TILE * (0.3 + random() * 1.4);
    }
  }
  for (const p of props) standing(p.rows, p.x, p.z, { flip: p.flip });
  if (terrain.sign) standing(theme.sign, ...terrain.sign);
  for (const tree of terrain.trees) standing(wall.rows, tree.x, tree.z + 0.2);
  for (const s of terrain.solids) place(s.name, thing(s.name), s.x, s.z + 0.2);
  for (const b of terrain.behind) place(b.name, thing(b.name), b.x, b.z, false, b.afloat ? terrain.depth : 0);
  // Things put at exactly the spot the scene says: moored boats, bollards, lamps.
  for (const f of terrain.fixed) place(f.name, thing(f.name), f.x, f.z, false, DECOR[f.name].afloat ? terrain.depth : 0);

  // A flower or pebble has its own box too: it is left out where anything standing would cover
  // part of it, or it would sit against water, so none is ever seen cut in half.
  const covered = (c, r) => {
    const x = worldX(c);
    const z = worldZ(r);
    const half = TILE * 0.45;
    if ([[c - 1, r], [c + 1, r], [c, r - 1], [c, r + 1]].some(([i, j]) => soaked.has(`${i},${j}`))) return true;
    if (grass.has(`${c},${r + 1}`)) return true;
    if (terrain.ramps.some((p) => x > p.x0 - half && x < p.x1 + half && z > p.z0 - half && z < p.z1 + half)) return true;
    if (terrain.terraces.some((t) => x > t.x0 - half && x < t.x1 + half && Math.abs(z - t.z1) < TILE)) return true;
    return [...plantings.values()].some(({ picture, spots }) => spots.some((s) => Math.abs(s.x - x) < (picture.width * PIXEL) / 2 + half
      && z > s.z - picture.height * PIXEL - half && z < s.z + TILE * 0.8));
  };
  for (const [number, c, r] of blooms) if (!covered(c, r)) paint(number, c, r);

  // Bake the shadows, then make the meshes.
  for (const s of shadowSpots) {
    // a round fade, squashed flat; wider things get a flatter one that follows their base
    const radius = s.w / PIXEL;
    ctx.save();
    ctx.translate(px(s.x), pz(s.z) + 2);
    ctx.scale(1, s.flat ? 0.24 : 0.45);
    const g = ctx.createRadialGradient(0, 0, 1, 0, 0, radius);
    g.addColorStop(0, '#0000005a');
    g.addColorStop(s.flat ? 0.7 : 0.35, '#00000038');
    g.addColorStop(1, '#00000000');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // A dark line right under each part of a building's base. A part that stops short of the
  // lowest step (a side wall beside a porch) gets its line further back, where that part is seen.
  for (const { picture, x, z, flip } of footings) {
    const { width, height } = picture;
    const { data } = picture.getContext('2d').getImageData(0, 0, width, height);
    const foot = pz(z + (height * PIXEL * 0.08) / 0.76);
    for (let i = 0; i < width; i++) {
      let up = 0;
      while (up < height && data[((height - 1 - up) * width + i) * 4 + 3] < 128) up++;
      if (up > height / 3) continue;
      const left = Math.round(px(x) + (flip ? width / 2 - i - 1 : i - width / 2));
      const at = Math.round(foot - up * 1.3);
      ctx.fillStyle = '#00000066';
      ctx.fillRect(left, at - 3, 1, 5);
      ctx.fillStyle = '#00000030';
      ctx.fillRect(left, at + 2, 1, 2);
    }
  }
  if (theme.quay && water.length) buildQuay();
  groundMap.needsUpdate = true;

  const matrix = new THREE.Matrix4();
  const lean = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), LEAN);
  for (const { picture, spots } of plantings.values()) {
    const map = mapTexture(picture);
    const material = new THREE.MeshStandardMaterial({ map, roughness: 1, alphaTest: 0.5, side: THREE.DoubleSide });
    // The picture's foot rests on the ground. (Leaning it with part below ground would let the
    // ground cut that part off, so it is moved forward by as much instead.)
    const geometry = standingQuad(picture.width * PIXEL, picture.height * PIXEL);
    const forward = (picture.height * PIXEL * 0.08) / 0.76;
    // Things inside the field are sorted with the Pokemon; the walls are always behind.
    const inside = spots.filter((s) => s.x >= BOUNDS.minX - 1 && s.x <= BOUNDS.maxX + 1 && s.z >= BOUNDS.minZ - 1 && s.z <= BOUNDS.maxZ + 0.5);
    const outside = spots.filter((s) => !inside.includes(s));
    if (outside.length) {
      const mesh = new THREE.InstancedMesh(geometry, material, outside.length);
      outside.forEach((s, i) => mesh.setMatrixAt(i, matrix.compose(new THREE.Vector3(s.x, s.y, s.z + forward), lean, new THREE.Vector3(s.flip ? -1 : 1, 1, 1))));
      group.add(mesh);
    }
    for (const s of inside) {
      const sorted = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ map, roughness: 1, alphaTest: 0.5, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide }));
      sorted.position.set(s.x, s.y, s.z + forward);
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
  const burning = []; // tufts on their way out
  const white = new THREE.Color('#ffffff');
  const ember = new THREE.Color('#ff8a30');
  const char = new THREE.Color('#2a1a14');
  const tint = new THREE.Color();
  let grassMaterial = null;
  if (theme.tall && grass.size) {
    // a theme without a tall grass square of its own names a drawn one
    const whole = typeof theme.tall === 'string' ? drawPicture(theme.tall, [1, 1]) : cutOut(square(theme.tall, set), [theme.ground[0], 1], set);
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
      list.forEach((_, i) => mesh.setColorAt(i, white));
      mesh.renderOrder = 1000 + rowKey;
      mesh.frustumCulled = false;
      group.add(mesh);
    }
  }

  group.userData.dispose = () => disposable.forEach((d) => d.dispose());
  group.userData.boxLines = () => {
    const lines = boxLines(terrain.boxes, terrain.heightAt);
    disposable.push(lines.geometry, lines.material);
    return lines;
  };
  // The tops of the things behind the field, which the camera must keep in view. A standing
  // picture leans back, so its top is higher and further back than its foot.
  group.userData.skyline = terrain.behind.flatMap((b) => {
    const picture = thing(b.name);
    const tall = picture.height * PIXEL;
    const y = terrain.heightAt(b.x, b.z) + tall * 0.65;
    const z = b.z + (tall * 0.08) / 0.76 - tall * 0.76;
    const half = (picture.width * PIXEL) / 2;
    return [new THREE.Vector3(Math.max(-9.4, b.x - half), y, z), new THREE.Vector3(Math.min(9.4, b.x + half), y, z)];
  });

  // ---- what the battle can interact with ------------------------------------
  const columnAt = (x) => Math.floor(x / TILE + COLUMNS / 2);
  const rowAt = (z) => Math.floor(z / TILE + ROWS / 2);
  const hidden = new THREE.Matrix4().makeScale(0, 0, 0);
  group.userData.field = {
    terrain,
    route: layout.openings ? { entry: layout.entry, exit: layout.exit, openings: layout.openings } : PLAIN_ROAD,
    isGrass: (x, z) => grass.has(`${columnAt(x)},${rowAt(z)}`),
    // Burns the tall grass within a radius; returns where it caught, for the flames.
    burn(x, z, radius) {
      const burnt = [];
      for (let r = rowAt(z - radius); r <= rowAt(z + radius); r++) {
        for (let c = columnAt(x - radius); c <= columnAt(x + radius); c++) {
          if (Math.hypot(worldX(c) - x, worldZ(r) - z) > radius || !grass.delete(`${c},${r}`)) continue;
          paint(theme.ground[0], c, r);
          // a soft scorch mark, running into its neighbours
          const mark = ctx.createRadialGradient(c * 16 + 8, r * 16 + 10, 2, c * 16 + 8, r * 16 + 10, 11);
          mark.addColorStop(0, '#2a1c1080');
          mark.addColorStop(1, '#2a1c1000');
          ctx.fillStyle = mark;
          ctx.fillRect(c * 16 - 4, r * 16 - 2, 24, 24);
          for (const t of tufts) if (t.key === `${c},${r}`) burning.push({ tuft: t, since: null, wait: Math.random() * 0.2 });
          burnt.push({ x: worldX(c), y: terrain.heightAt(worldX(c), worldZ(r)), z: worldZ(r) });
        }
      }
      if (burnt.length) groundMap.needsUpdate = true;
      return burnt;
    },
    // Each frame: the clock for swaying, and who is pushing the grass aside.
    stir(seconds, walkers) {
      grassUniforms.uTime.value = seconds;
      if (shores?.roll(seconds)) groundMap.needsUpdate = true;
      harbourFlow?.(seconds);
      if (backdrop.clouds) backdrop.clouds.offset.x = driftOffset(seconds);
      // burning tufts flare, wither down and are gone
      for (let i = burning.length - 1; i >= 0; i--) {
        const fire = burning[i];
        fire.since ??= seconds + fire.wait;
        const k = Math.max(0, Math.min(1, (seconds - fire.since) / 0.9));
        const { mesh, index, x, z } = fire.tuft;
        const shake = Math.sin((seconds + fire.wait) * 40) * 0.04 * (1 - k);
        if (k >= 1) {
          mesh.setMatrixAt(index, hidden);
          burning.splice(i, 1);
        } else {
          mesh.setMatrixAt(index, matrix.compose(new THREE.Vector3(x + shake, terrain.heightAt(x, z), z), lean, new THREE.Vector3(1 - 0.35 * k, 1 - k * k, 1)));
        }
        if (k < 0.35) tint.copy(white).lerp(ember, k / 0.35);
        else tint.copy(ember).lerp(char, (k - 0.35) / 0.65);
        mesh.setColorAt(index, tint);
        mesh.instanceMatrix.needsUpdate = true;
        mesh.instanceColor.needsUpdate = true;
      }
      pushers.forEach((p, i) => {
        const w = walkers[i];
        if (w) p.set(w.x, w.z, w.radius * 1.6 + 0.35);
        else p.set(0, 0, 0);
      });
    },
    breakables: terrain.blocks
      .map(([x, z], i) => ({ kind: theme.breakables[i % theme.breakables.length].kind, x, z, y: terrain.heightAt(x, z) })),
    picture: mapTexture,
  };
  return group;
}

// Whether the back of a field is level all the way across: no ledges, or one ledge from edge to edge.
function evenBack(layout) {
  const tops = layout.terraces ?? [];
  if (!tops.length) return true;
  const edge = 8 * TILE;
  const spans = tops.map((t) => [Math.max(-edge, t.x0), Math.min(edge, t.x1)]).sort((a, b) => a[0] - b[0]);
  let reach = -edge;
  for (const [a, b] of spans) {
    if (a > reach + 0.3) return false;
    reach = Math.max(reach, b);
  }
  return reach >= edge - 0.3;
}

export function createArena(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'low-power' });
  renderer.setClearColor(0x000000, 0); // an open field's sky is the canvas behind (horizon.js)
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
  let open = null; // the big zone whose sky shows behind this field, or null for a closed one
  let evening = false;
  let boxes = false; // draw every thing's box (dev mode)
  let outline = null;
  // The light of the field now, so it can be dimmed and brought back.
  const lit = { sky: new THREE.Color(), power: 2.1, dim: 0 };
  const night = new THREE.Color('#05060c');
  function shine() {
    const left = 1 - 0.85 * lit.dim;
    hemisphere.intensity = lit.power * left;
    sun.intensity = left;
    scene.fog.color.copy(lit.sky).lerp(night, lit.dim);
    scene.background = open ? null : scene.fog.color.clone();
  }
  // 0: normal light. 1: the field all but dark, while the Pokemon (which need no light) stay bright.
  function dim(amount) {
    if (amount === lit.dim) return;
    lit.dim = amount;
    shine();
  }
  function showBoxes(on = !boxes) {
    boxes = on;
    if (outline) scene.remove(outline);
    outline = null;
    if (boxes && scenery) scene.add(outline = scenery.userData.boxLines());
    return boxes;
  }
  // How far down a road, out from its opening, a Pokemon has to be to be off the screen.
  const point = new THREE.Vector3();
  function beyond(opening) {
    for (let d = 1; d < 16; d += 0.5) {
      const { x, z } = along(opening, -d);
      point.set(x, 0.6, z).project(camera);
      if (Math.abs(point.x) > 1.08 || Math.abs(point.y) > 1.1) return d;
    }
    return 16;
  }

  // Call after loadTiles(). variant: which zone of a level; late: warmer evening light.
  // areaId picks that big zone's own maps (content/scenes.js); without it the field is a plain one.
  function setLook(name, variant = 0, late = false, extra = 0, areaId = null) {
    const key = `${name}:${variant}:${late}:${extra}:${areaId}`;
    if (key === current) return;
    const theme = THEMES[name] ?? THEMES.route;
    if (scenery) { scene.remove(scenery); scenery.userData.dispose(); }
    const index = Object.keys(THEMES).indexOf(name);
    // (no big zone: the tutorial and training, on the first zone that has this look)
    const layout = sceneLayout(areaId, variant, extra)
      ?? practiceLayout(LEVELS.find((level) => level.look === name)?.areaId)
      ?? LAYOUTS[variant % LAYOUTS.length];
    // A place opens onto the sky only if its back is all at one height: a ledge across part of the
    // back would leave a notch where the low ground looks straight through into the distance.
    open = hasHorizon(areaId) && evenBack(layout) ? areaId : null;
    scenery = buildScenery(theme, layout, 101 + index * 31 + variant * 7 + extra * 131, name, open ? HORIZON_Z : null);
    scenery.userData.field.beyond = beyond;
    scene.add(scenery);
    skyline = scenery.userData.skyline;
    // an open field leaves room above its back row for the sky (and a little more air round the field)
    // (the room is over the tallest thing at the back as well as over the ground behind it)
    if (open) skyline = [...skyline, ...skyline.map((p) => p.clone().setY(p.y + SKY_OVER)), new THREE.Vector3(-7, 0, SKY_ROOM), new THREE.Vector3(7, 0, SKY_ROOM)];
    resize();
    const light = { sky: theme.sky, tint: theme.light, power: theme.power ?? 2.1 };
    if (late && !theme.indoor) Object.assign(light, { sky: '#ffb487', tint: '#ffd2a8' });
    hemisphere.color.set(light.tint);
    hemisphere.groundColor.set(light.tint);
    sun.color.set(light.tint);
    // an open field's far trees fade into the colour of its sky
    lit.sky.set(open ? HAZE[open] : light.sky);
    if (open && late) lit.sky.lerp(new THREE.Color('#ffb487'), 0.5);
    evening = late;
    lit.power = light.power;
    shine();
    showBoxes(boxes);
    current = key;
  }

  // Where the sky canvas goes: the line where the ground stops (CSS pixels from the top), and how
  // big its pixels are (half a sprite pixel there, so far things read as far). Null on a closed field.
  const probe = new THREE.Vector3();
  function horizon() {
    if (!open) return null;
    probe.set(0, 0, HORIZON_Z).project(camera);
    const line = ((1 - probe.y) / 2) * window.innerHeight;
    const left = probe.x;
    probe.set(1, 0, HORIZON_Z).project(camera);
    const perUnit = ((probe.x - left) / 2) * window.innerWidth;
    return { areaId: open, late: evening, line, pixel: Math.max(2, Math.round(perUnit * PIXEL * 0.5)) };
  }

  // The part of the field that must never hide behind the HUD.
  const corners = [];
  for (const x of [-9.4, 9.4]) {
    for (const z of [-5.6, 5.6]) corners.push(new THREE.Vector3(x, 0, z), new THREE.Vector3(x, 2.4, z));
  }
  let skyline = []; // the tops of what stands behind this field
  let insets = { top: 0, bottom: 0, right: 0 };

  function frame(distance, w, h) {
    camera.position.set(0, distance * 0.76, distance * 0.65);
    camera.lookAt(target);
    camera.updateMatrixWorld();
    camera.updateProjectionMatrix();
    const points = [...corners, ...skyline].map((c) => c.clone().project(camera));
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

  return { renderer, scene, camera, resize, setInsets, setLook, dim, showBoxes, horizon, darkness: () => lit.dim, field: () => scenery?.userData.field };
}
