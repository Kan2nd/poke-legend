// PMD sprite sheets: one column per frame, one row per facing direction.
// Rows run Down, DownRight, Right, UpRight, Up, UpLeft, Left, DownLeft.
import * as THREE from 'three';

export const PIXEL = 1 / 15; // world units per sprite pixel
const LOOPING = new Set(['Idle', 'Walk', 'Sleep']);

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load ${url}`));
    img.src = url;
  });
}

function pixels(img) {
  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0);
  return ctx.getImageData(0, 0, img.width, img.height).data;
}

export function pixelTexture(img) {
  const texture = new THREE.Texture(img);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

// The shadow sheet marks where the feet touch the ground with a white pixel.
function groundPoint(data, sheetWidth, w, h, row) {
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = ((row * h + y) * sheetWidth + x) * 4;
      if (data[i] === 255 && data[i + 1] === 255 && data[i + 2] === 255 && data[i + 3] === 255) return [x + 0.5, y + 0.5];
    }
  }
  return [w / 2, h * 0.7];
}

function topOfBody(data, sheetWidth, w, h) {
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * sheetWidth + x) * 4 + 3] > 0) return y;
    }
  }
  return 0;
}

// Returns a library that is filled as battles need Pokemon: await library.ensure(dexNumbers).
export async function loadPokemon() {
  const manifest = await (await fetch('/sprites/manifest.json')).json();
  const library = {};
  const loading = new Map();

  async function load(dex) {
    const info = manifest[dex];
    if (!info) throw new Error(`no sprites for Pokedex number ${dex}; run "npm run assets"`);
    const anims = {};
    await Promise.all(Object.entries(info.anims).map(async ([name, a]) => {
      const [sheet, shadow] = await Promise.all([
        loadImage(`/sprites/${dex}/${a.file}-Anim.png`),
        loadImage(`/sprites/${dex}/${a.file}-Shadow.png`),
      ]);
      const cols = Math.round(sheet.width / a.w);
      const rows = Math.round(sheet.height / a.h);
      const shadowData = pixels(shadow);
      const anchors = Array.from({ length: rows }, (_, row) => groundPoint(shadowData, shadow.width, a.w, a.h, row));
      const times = a.durations.slice(0, cols).map((d) => d / 60);
      const length = times.reduce((s, t) => s + t, 0);
      const hitFrame = a.hit ?? Math.floor(cols * 0.4);
      const hitTime = times.slice(0, hitFrame).reduce((s, t) => s + t, 0);
      anims[name] = { ...a, cols, rows, anchors, times, length, hitTime, texture: pixelTexture(sheet) };
      if (name === 'Idle') {
        const data = pixels(sheet);
        anims[name].headHeight = (anchors[0][1] - topOfBody(data, sheet.width, a.w, a.h)) * PIXEL;
      }
    }));
    library[dex] = { dex, name: info.name, anims, height: anims.Idle.headHeight };
  }

  Object.defineProperty(library, 'ensure', {
    value: (dexNumbers) => Promise.all([...new Set(dexNumbers)].map((dex) => {
      if (!loading.has(dex)) loading.set(dex, load(dex).catch((error) => { loading.delete(dex); throw error; }));
      return loading.get(dex);
    })),
  });
  return library;
}

export class PokemonSprite {
  constructor(species, scale = 1) {
    this.species = species;
    this.scale = scale;
    this.stretch = { wide: 1, tall: 1 };
    this.textures = {};
    this.material = new THREE.SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false, alphaTest: 0.05 });
    this.object = new THREE.Sprite(this.material);
    this.direction = 0;
    this.anim = null;
    this.play('Idle');
  }

  play(name, restart = false) {
    if (!this.species.anims[name]) name = 'Idle';
    if (this.anim === name && !restart) return;
    this.anim = name;
    this.time = 0;
    this.textures[name] ??= this.species.anims[name].texture.clone();
    this.material.map = this.textures[name];
    this.material.needsUpdate = true;
    this.update(0);
  }

  face(dx, dz) {
    if (Math.abs(dx) + Math.abs(dz) < 1e-4) return;
    this.direction = (Math.round(Math.atan2(dx, dz) / (Math.PI / 4)) + 8) % 8;
  }

  update(dt) {
    const a = this.species.anims[this.anim];
    this.time += dt;
    let t = LOOPING.has(this.anim) ? this.time % a.length : Math.min(this.time, a.length - 1e-4);
    let frame = 0;
    while (frame < a.times.length - 1 && t >= a.times[frame]) t -= a.times[frame++];

    const row = this.direction % a.rows;
    const texture = this.textures[this.anim];
    texture.repeat.set(1 / a.cols, 1 / a.rows);
    texture.offset.set(frame / a.cols, 1 - (row + 1) / a.rows);

    const [ax, ay] = a.anchors[row];
    this.object.center.set(ax / a.w, 1 - ay / a.h);
    this.resize();
  }

  resize() {
    const a = this.species.anims[this.anim];
    const { wide, tall } = this.stretch;
    this.object.scale.set(a.w * PIXEL * this.scale * wide, a.h * PIXEL * this.scale * tall, 1);
  }

  dispose() {
    Object.values(this.textures).forEach((t) => t.dispose());
    this.material.dispose();
  }
}

// The training dummy: a straw target on a post, drawn here instead of loaded.
export function dummySpecies() {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 48;
  const ctx = canvas.getContext('2d');
  const box = (color, x, y, w, h) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
  box('#5a3418', 14, 20, 4, 27); // post
  box('#8a5a2a', 15, 20, 2, 27);
  box('#3a2010', 8, 44, 16, 3); // foot
  box('#5a3418', 4, 22, 24, 3); // arms
  box('#d8b060', 8, 8, 16, 22); // straw body
  box('#f0d080', 9, 9, 6, 20);
  box('#a8803a', 8, 29, 16, 1);
  box('#3a2a10', 7, 7, 18, 1); box('#3a2a10', 7, 30, 18, 1); box('#3a2a10', 7, 7, 1, 24); box('#3a2a10', 24, 7, 1, 24);
  // target rings
  box('#f4f4ee', 11, 13, 10, 10);
  box('#d8302f', 12, 14, 8, 8);
  box('#f4f4ee', 14, 16, 4, 4);
  box('#d8302f', 15, 17, 2, 2);
  box('#c89a50', 11, 2, 10, 6); // head
  box('#3a2a10', 13, 4, 2, 2); box('#3a2a10', 17, 4, 2, 2);
  const anim = {
    file: 'dummy', w: 32, h: 48, hit: null, durations: [60], cols: 1, rows: 1, anchors: [[16, 47]],
    times: [1], length: 1, hitTime: 0, texture: pixelTexture(canvas), headHeight: 46 * PIXEL,
  };
  return { dex: 'dummy', name: 'Training Dummy', anims: { Idle: anim, Hurt: anim }, height: 46 * PIXEL };
}
