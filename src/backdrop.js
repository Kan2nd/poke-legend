// The far edge of every battlefield: a painted sky and ridge that stand behind the trees, so a wide
// or tall window never shows the end of the world. Drawn at the same pixel size as the sprites.
// Method from pixelcore: layers (sky, far ridge, near ridge, clouds) that sit at different depths,
// and clouds that drift in whole pixels on one shared clock (see `driftOffset`).
import * as THREE from 'three';

export const RIDGE_WIDTH = 1536;
export const RIDGE_HEIGHT = 256;

const seeded = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// What each field looks like far away. sky: bands top to bottom; ridges: far to near.
// fog: the colour the lowest band melts into, matching the walls of trees in front.
const KINDS = {
  hills: {
    sky: ['#4fb0ee', '#62bcf2', '#78c8f4', '#90d4f8', '#aadefa', '#c4e8fc'],
    ridges: [{ at: 150, amp: 80, color: '#8eaed6', shade: '#7898c4', rough: 3 }, { at: 190, amp: 46, color: '#6aa468', shade: '#4e8654', rough: 2, trees: '#3c7448' }],
    clouds: ['#ffffff', '#dcecfa'], cloudCount: 11, sun: null,
  },
  sea: {
    sky: ['#58b8f0', '#6cc4f4', '#84d0f6', '#9edcf8', '#b8e6fa', '#d4f0fc'],
    ridges: [{ at: 196, amp: 22, color: '#86a8cc', shade: '#6e92b8', rough: 2 }],
    sea: ['#3c8cd0', '#4a9ad8', '#5aa8e0'], clouds: ['#ffffff', '#d8eaf8'], cloudCount: 9,
  },
  forest: {
    sky: ['#1e3e34', '#244a3a', '#2c5642', '#356248', '#406e50', '#4e7c58'],
    ridges: [{ at: 140, amp: 70, color: '#2f5a44', shade: '#264a38', rough: 3 }, { at: 186, amp: 50, color: '#244838', shade: '#1c3a2c', rough: 2, trees: '#16301f' }],
    clouds: ['#7ea890', '#5f8e78'], cloudCount: 7, mist: '#9cc4a8',
  },
  cave: {
    sky: ['#0a0812', '#0e0b1a', '#130f22', '#19142c', '#201a36', '#282140'],
    ridges: [{ at: 120, amp: 96, color: '#2a2342', shade: '#1e1832', rough: 5, drip: true }, { at: 176, amp: 60, color: '#1a1530', shade: '#120e22', rough: 4 }],
    glow: '#7a6fd8', clouds: null,
  },
  tower: {
    sky: ['#1a1238', '#241a4a', '#2e2260', '#3a2c74', '#483688', '#5a449a'],
    ridges: [{ at: 160, amp: 70, color: '#3a2c66', shade: '#2c2050', rough: 3 }, { at: 198, amp: 40, color: '#241a44', shade: '#1a1234', rough: 2, trees: '#140e2a' }],
    stars: true, moon: '#f4ecff', clouds: ['#5a4a96', '#483a7e'], cloudCount: 7,
  },
  volcano: {
    sky: ['#240806', '#3a0e08', '#52140a', '#70200c', '#903012', '#b44818'],
    ridges: [{ at: 120, amp: 96, color: '#4a1a10', shade: '#36110a', rough: 4, cone: true }, { at: 190, amp: 48, color: '#2e0e08', shade: '#220a06', rough: 3 }],
    glow: '#ff7a28', clouds: ['#5a2a20', '#3e1a14'], cloudCount: 8,
  },
  ice: {
    sky: ['#0e2840', '#12344e', '#18405e', '#204e70', '#2a5e84', '#3a7098'],
    ridges: [{ at: 140, amp: 92, color: '#9ccce8', shade: '#78acd0', rough: 5, peaks: true }, { at: 192, amp: 48, color: '#cfeefc', shade: '#a8d4ec', rough: 3 }],
    stars: true, clouds: ['#7ec0e0', '#5ea4cc'], cloudCount: 6,
  },
  dusk: {
    sky: ['#e8884a', '#f0a05a', '#f6b868', '#fad080', '#fde0a0', '#fff0c4'],
    ridges: [{ at: 140, amp: 70, color: '#c8844a', shade: '#a86a38', rough: 4, mesa: true }, { at: 190, amp: 44, color: '#9a5c34', shade: '#7e4628', rough: 3 }],
    sun: '#fff4cc', clouds: ['#ffd8a0', '#f0b878'], cloudCount: 8,
  },
};

// Which look gets which backdrop.
export const BACKDROP_OF = {
  route: 'hills', village: 'hills', cape: 'sea', harbor: 'sea', forest: 'forest', cave: 'cave',
  tower: 'tower', volcano: 'volcano', ice: 'ice', plateau: 'dusk',
};

// A rolling line of heights: a few slow waves plus a little chunk, in whole pixels.
function heights(width, at, amp, rough, rand, style) {
  const waves = Array.from({ length: 4 }, (_, i) => ({ f: (0.004 + rand() * 0.006) * (i + 1), p: rand() * 6.3, a: 1 / (i + 1.2) }));
  const out = [];
  for (let x = 0; x < width; x++) {
    let v = 0;
    let total = 0;
    for (const w of waves) { v += Math.sin(x * w.f + w.p) * w.a; total += w.a; }
    let h = 0.5 + 0.5 * (v / total);
    if (style.peaks) h = Math.pow(h, 1.6); // sharper summits
    if (style.mesa) h = Math.round(h * 4) / 4; // flat tops
    out.push(h);
  }
  // chunky: hold each height for `rough` pixels
  return out.map((_, x) => at - Math.round(out[x - (x % rough)] * amp));
}

function paintSky(ctx, spec, rand) {
  const band = RIDGE_HEIGHT / spec.sky.length;
  spec.sky.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, Math.floor(i * band), RIDGE_WIDTH, Math.ceil(band) + 1);
    // a dithered edge to the next band, so the gradient steps like pixel art
    if (i < spec.sky.length - 1) {
      ctx.fillStyle = spec.sky[i + 1];
      const y = Math.floor((i + 1) * band) - 2;
      for (let x = 0; x < RIDGE_WIDTH; x += 2) ctx.fillRect(x + (y % 4 === 0 ? 1 : 0), y, 1, 1);
    }
  });
  if (spec.stars) {
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = rand() < 0.2 ? '#ffffff' : '#c8c0f0';
      const x = Math.floor(rand() * RIDGE_WIDTH);
      const y = Math.floor(rand() * RIDGE_HEIGHT * 0.5);
      ctx.fillRect(x, y, 1, 1);
      if (rand() < 0.12) ctx.fillRect(x - 1, y, 3, 1), ctx.fillRect(x, y - 1, 1, 3);
    }
  }
  if (spec.moon) {
    const [x, y, r] = [RIDGE_WIDTH * 0.62, 52, 15];
    ctx.fillStyle = spec.moon;
    for (let dy = -r; dy <= r; dy++) {
      const run = Math.floor(Math.sqrt(r * r - dy * dy));
      ctx.fillRect(x - run, y + dy, run * 2, 1);
    }
    ctx.fillStyle = '#d6c8f0';
    ctx.fillRect(x - 6, y - 4, 4, 3);
    ctx.fillRect(x + 3, y + 3, 5, 4);
  }
  if (spec.sun) {
    const [x, y, r] = [RIDGE_WIDTH * 0.4, 150, 26];
    ctx.fillStyle = spec.sun;
    for (let dy = -r; dy <= r; dy++) {
      const run = Math.floor(Math.sqrt(r * r - dy * dy));
      ctx.fillRect(x - run, y + dy, run * 2, 1);
    }
  }
  if (spec.glow) {
    // a warm (or cold) light low on the horizon, in stepped rings
    for (let i = 5; i >= 1; i--) {
      ctx.globalAlpha = 0.07;
      ctx.fillStyle = spec.glow;
      ctx.fillRect(0, RIDGE_HEIGHT - 40 - i * 22, RIDGE_WIDTH, i * 22 + 40);
    }
    ctx.globalAlpha = 1;
  }
}

function paintRidge(ctx, layer, rand) {
  const top = heights(RIDGE_WIDTH, layer.at, layer.amp, layer.rough, rand, layer);
  for (let x = 0; x < RIDGE_WIDTH; x++) {
    const y = top[x];
    ctx.fillStyle = layer.color;
    ctx.fillRect(x, y, 1, RIDGE_HEIGHT - y);
    // the slope turned away from the light is darker, and the edge catches a thin highlight
    const away = (top[Math.min(RIDGE_WIDTH - 1, x + 4)] ?? y) - top[Math.max(0, x - 4)];
    if (away > 0) {
      ctx.fillStyle = layer.shade;
      ctx.fillRect(x, y + 1, 1, Math.min(RIDGE_HEIGHT - y, 14 + layer.amp * 0.3));
    }
    ctx.fillStyle = '#ffffff22';
    ctx.fillRect(x, y, 1, 1);
    if (layer.drip && rand() < 0.012) { // stalactites hanging from the cave's roof line
      ctx.fillStyle = layer.shade;
      const len = 6 + Math.floor(rand() * 14);
      for (let i = 0; i < len; i++) ctx.fillRect(x + (i < len / 2 ? 0 : 1) - 1, y + i, 3 - Math.floor(i / (len / 3)), 1);
    }
  }
  if (layer.trees) { // a fringe of small trees along the crest
    ctx.fillStyle = layer.trees;
    for (let x = 4; x < RIDGE_WIDTH; x += 5 + Math.floor(rand() * 4)) {
      const y = top[x];
      const h = 8 + Math.floor(rand() * 8);
      for (let i = 0; i < h; i++) ctx.fillRect(x - Math.floor(i / 3), y - h + i + 4, 1 + Math.floor(i / 1.5), 1);
    }
  }
  if (layer.cone) { // a volcano: a tall cone with a glowing mouth and a few streaks of lava
    const cx = Math.floor(RIDGE_WIDTH * 0.28);
    const base = layer.at + 10;
    const height = 120;
    for (let i = 0; i < height; i++) {
      const half = Math.floor(10 + i * 0.95);
      ctx.fillStyle = layer.color;
      ctx.fillRect(cx - half, base - height + i, half * 2, 1);
      ctx.fillStyle = layer.shade;
      ctx.fillRect(cx + Math.floor(half * 0.2), base - height + i, Math.ceil(half * 0.8), 1);
    }
    ctx.fillStyle = '#ffb040';
    ctx.fillRect(cx - 9, base - height, 18, 3);
    ctx.fillStyle = '#ff6a20';
    for (const dx of [-6, -1, 5]) for (let i = 0; i < 26 + rand() * 30; i++) ctx.fillRect(cx + dx + Math.floor(i * dx * 0.05), base - height + 3 + i, 2, 1);
  }
}

// Soft stepped clouds (or smoke, or mist) painted in a separate, see-through layer that drifts.
function paintClouds(ctx, spec, rand) {
  if (!spec.clouds) return;
  const [light, shade] = spec.clouds;
  for (let i = 0; i < spec.cloudCount; i++) {
    const w = 40 + Math.floor(rand() * 70);
    // always whole inside the picture, so a cloud is never cut where the drift wraps round
    const x = Math.min(RIDGE_WIDTH - w - 2, Math.floor((i + rand() * 0.8) * (RIDGE_WIDTH / spec.cloudCount)));
    const y = 20 + Math.floor(rand() * 90);
    const rows = 5 + Math.floor(rand() * 3);
    for (let r = 0; r < rows; r++) {
      const inset = Math.floor(Math.abs(r - rows * 0.55) * 5);
      ctx.fillStyle = r < rows - 2 ? light : shade;
      ctx.fillRect(x + inset, y + r * 3, w - inset * 2, 3);
    }
  }
}

function paintSea(ctx, spec, rand) {
  if (!spec.sea) return;
  const top = 176;
  spec.sea.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, top + i * 26, RIDGE_WIDTH, RIDGE_HEIGHT - top - i * 26);
  });
  ctx.fillStyle = '#ffffff55';
  for (let i = 0; i < 160; i++) ctx.fillRect(Math.floor(rand() * RIDGE_WIDTH), top + 4 + Math.floor(rand() * 70), 4 + Math.floor(rand() * 6), 1);
}

// Returns the two canvases: the fixed backdrop and the clouds that drift over it.
export function paintBackdrop(kind, seed = 7) {
  const spec = KINDS[kind] ?? KINDS.hills;
  const rand = seeded(seed + 17);
  const back = document.createElement('canvas');
  back.width = RIDGE_WIDTH;
  back.height = RIDGE_HEIGHT;
  const ctx = back.getContext('2d');
  paintSky(ctx, spec, rand);
  paintSea(ctx, spec, rand);
  for (const layer of spec.ridges) paintRidge(ctx, layer, rand);
  const drift = document.createElement('canvas');
  drift.width = RIDGE_WIDTH;
  drift.height = RIDGE_HEIGHT;
  paintClouds(drift.getContext('2d'), spec, rand);
  return { back, drift, hasClouds: Boolean(spec.clouds) };
}

// Whole pixels, a few a second: the one clock the clouds share.
export const driftOffset = (seconds, pixelsPerSecond = 3) => (Math.floor(seconds * pixelsPerSecond) % RIDGE_WIDTH) / RIDGE_WIDTH;

export function backdropMeshes(kind, seed, pixel) {
  const { back, drift, hasClouds } = paintBackdrop(kind, seed);
  const make = (canvas, repeat) => {
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestFilter;
    texture.generateMipmaps = false;
    if (repeat) texture.wrapS = THREE.RepeatWrapping;
    return texture;
  };
  const width = RIDGE_WIDTH * pixel;
  const height = RIDGE_HEIGHT * pixel;
  const geometry = new THREE.PlaneGeometry(width, height);
  geometry.translate(0, height / 2, 0);
  const backMap = make(back, false);
  const backMesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ map: backMap, fog: false }));
  const parts = { meshes: [backMesh], maps: [backMap], materials: [backMesh.material], geometry, clouds: null };
  if (hasClouds) {
    const cloudMap = make(drift, true);
    const cloudMesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ map: cloudMap, transparent: true, alphaTest: 0.4, fog: false }));
    cloudMesh.position.z = 0.05;
    parts.meshes.push(cloudMesh);
    parts.maps.push(cloudMap);
    parts.materials.push(cloudMesh.material);
    parts.clouds = cloudMap;
  }
  return parts;
}
