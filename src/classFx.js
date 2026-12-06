// What the roles look like in a fight, drawn live with pixelfx (src/vendor/pixelfx, MIT: see its
// LICENSE and NOTICE.md). Each effect draws into a small canvas shown as a sprite in the scene, at
// the same size of pixel as the Pokemon.
import * as THREE from 'three';
import { createFrame, clearFrame, createFx, composite } from './vendor/pixelfx/core/index.js';
import * as slash from './vendor/pixelfx/fx/melee/double-slash.js';
import * as shield from './vendor/pixelfx/fx/impacts/shield-block.js';
import * as drain from './vendor/pixelfx/fx/shadow/drain-motes.js';
import * as tend from './vendor/pixelfx/fx/status/tend-mark.js';
import { PIXEL } from './sprites.js';
import { depthOrder } from './arena.js';

// anchor: the point of the picture (from the effect's own origin) that is put on the spot given.
const KINDS = {
  finish: { mod: slash, anchor: [34, -24] }, // the middle of the crossed cuts
  brace: { mod: shield, anchor: [0, 0], options: { rx: 19, ry: 29 } }, // the feet of the one shielded, sized to a Pokemon
  drain: { mod: drain, anchor: [0, -18], size: [220, 180], origin: [110, 110] }, // the drinker's chest
  tend: { mod: tend, anchor: [0, 0] }, // the feet of the one looked after
};

export function createClassFx(scene) {
  // One picture in the scene. layer: 'front', 'back' (behind its Pokemon) or undefined for both.
  function picture(kind, { flip = false, layer, ...options } = {}) {
    const { mod, anchor, size = mod.meta.size, origin = mod.meta.origin, options: sized } = KINDS[kind];
    const [w, h] = size;
    const ox = flip ? w - origin[0] : origin[0];
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    const pixels = ctx.createImageData(w, h);
    const frame = createFrame(w, h);
    const fx = createFx(mod, { x: ox, y: origin[1], flip, ...sized, ...options });
    const texture = new THREE.CanvasTexture(canvas);
    texture.magFilter = texture.minFilter = THREE.NearestFilter;
    texture.generateMipmaps = false;
    texture.colorSpace = THREE.SRGBColorSpace;
    const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false, depthWrite: false });
    const sprite = new THREE.Sprite(material);
    sprite.scale.set(w * PIXEL, h * PIXEL, 1);
    sprite.center.set((ox + (flip ? -anchor[0] : anchor[0])) / w, 1 - (origin[1] + anchor[1]) / h);
    scene.add(sprite);
    return {
      fx,
      sprite,
      step(dt) {
        fx.update(dt);
        clearFrame(frame);
        fx.draw(frame, layer);
        composite(frame, pixels.data, null, 0.8);
        ctx.putImageData(pixels, 0, 0);
        texture.needsUpdate = true;
      },
      remove() {
        scene.remove(sprite);
        texture.dispose();
        material.dispose();
      },
    };
  }

  let once = []; // effects that play through and end
  const marks = new Map(); // key -> the two halves of a loop that stays while wanted

  // Plays `kind` at a spot in the world, over the move's own effects (drawn at 5000) so it reads.
  function show(kind, at, options) {
    const item = picture(kind, options);
    item.sprite.position.copy(at);
    item.sprite.renderOrder = 5100;
    item.step(0);
    once.push(item);
  }

  // The marks wanted now: [{ key, x, y, z }]. Those no longer listed go away.
  function setMarks(list) {
    const wanted = new Set(list.map((m) => m.key));
    for (const [key, halves] of marks) {
      if (wanted.has(key)) continue;
      halves.forEach((h) => h.remove());
      marks.delete(key);
    }
    for (const { key, x, y, z } of list) {
      if (!marks.has(key)) {
        const halves = ['back', 'front'].map((layer) => picture('tend', { layer }));
        halves.forEach((h) => h.step(0));
        marks.set(key, halves);
      }
      marks.get(key).forEach((h, i) => {
        h.sprite.position.set(x, y, z);
        h.sprite.renderOrder = depthOrder(z) + (i ? 1 : -1);
      });
    }
  }

  function update(dt) {
    once = once.filter((item) => {
      item.step(dt);
      if (!item.fx.done()) return true;
      item.remove();
      return false;
    });
    marks.forEach((halves) => halves.forEach((h) => h.step(dt)));
  }

  function clear() {
    once.forEach((item) => item.remove());
    once = [];
    setMarks([]);
  }

  return { show, setMarks, update, clear };
}
