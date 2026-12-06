// Plays move effects: animated sprite strips from content/fx.js, put together as each
// move's `fx` describes. onImpact() is called once, when the move should land.
import * as THREE from 'three';
import { ANIMS, animFile, animFit } from './content/fx.js';
import { PACE } from './content/battle.js';
import { PIXEL, pixelTexture } from './sprites.js';
import { canvasTexture } from './arena.js';
import { objectStrip } from './objects.js';
import { createClassFx } from './classFx.js';

const FPS = PACE.effectFps;

const stinger = () => {
  const texture = canvasTexture(32, 32, (ctx) => {
    ctx.fillStyle = '#f0ddff';
    ctx.strokeStyle = '#6b21a8';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(30, 16); ctx.lineTo(3, 11); ctx.lineTo(8, 16); ctx.lineTo(3, 21); ctx.closePath();
    ctx.fill(); ctx.stroke();
  });
  return texture.image;
};

// A steel gear, for the machine enemies.
const gear = () => canvasTexture(24, 24, (ctx) => {
  ctx.translate(12, 12);
  ctx.fillStyle = '#4a5260';
  for (let i = 0; i < 8; i++) { ctx.rotate(Math.PI / 4); ctx.fillRect(-2.5, -11.5, 5, 6); }
  ctx.beginPath(); ctx.arc(0, 0, 8.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9d2e0';
  for (let i = 0; i < 8; i++) { ctx.rotate(Math.PI / 4); ctx.fillRect(-1.5, -10.5, 3, 5); }
  ctx.beginPath(); ctx.arc(0, 0, 7.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#eef3fa'; ctx.beginPath(); ctx.arc(-2, -2, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a5260'; ctx.beginPath(); ctx.arc(0, 0, 2.5, 0, Math.PI * 2); ctx.fill();
}).image;
// A bright laser bolt pointing right.
const laser = () => canvasTexture(32, 8, (ctx) => {
  ctx.fillStyle = '#ff4a8a'; ctx.fillRect(0, 1, 32, 6);
  ctx.fillStyle = '#ffb0d0'; ctx.fillRect(2, 2, 29, 4);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(5, 3, 26, 2);
}).image;

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`effect picture ${url} is missing`));
    img.src = url;
  });
}

// Frames are square; "Dir8" sheets have one row per direction and only the first is used.
function describe(img, file, fit = null) {
  const rows = file.endsWith('.Dir8') ? 8 : 1;
  const size = img.height / rows;
  // a sheet with a "fit" is drawn that many world units wide at scale 1, however big its frames are
  return { texture: pixelTexture(img), image: img, rows, size, frames: Math.max(1, Math.round(img.width / size)), width: size, height: size, unit: fit ? fit / size : undefined };
}

export async function createEffects(scene) {
  const roles = createClassFx(scene);
  const sheets = {};
  await Promise.all(Object.entries(ANIMS).map(async ([name, value]) => {
    const file = animFile(value);
    sheets[name] = describe(await loadImage(`/anim/${file}.png`), file, animFit(value));
  }));
  const still = (img) => ({ texture: pixelTexture(img), image: img, rows: 1, frames: 1, width: img.width, height: img.height });
  sheets.stinger = still(stinger());
  sheets.gear = still(gear());
  sheets.laser = still(laser());
  // FireRed's own field effects: grass shaking as someone steps in, rings on water.
  for (const [name, source] of [['gbaGrass', 'grass'], ['gbaRipple', 'ripple']]) {
    const strip = objectStrip(source);
    sheets[name] = { texture: pixelTexture(strip.canvas), image: strip.canvas, rows: 1, frames: strip.frames, width: strip.size, height: strip.size };
  }
  sheets.bolt = still(await loadImage('/fx/lightning.png'));
  sheets.bolt.unit = 1 / 55; // the lightning picture is much larger than the pixel sheets

  let active = [];

  function addTween(duration, tick, done, delay = 0, object = null) {
    if (object) { object.visible = false; scene.add(object); }
    active.push({ duration, tick, done, delay, object, time: 0 });
  }
  const later = (seconds, done) => addTween(Math.max(0.01, seconds), () => {}, done);

  // Shows one sheet for `time` seconds, playing its frames once (or looping).
  // move(k, position) can place it every step; k runs from 0 to 1.
  function play(name, { at, scale = 1, time, delay = 0, tint, rotation = 0, loop = false, fade = false, move }) {
    const sheet = sheets[name];
    if (!sheet) throw new Error(`Unknown effect "${name}"`);
    const duration = time ?? Math.max(0.18, Math.min(0.9, sheet.frames / FPS));
    const texture = sheet.texture.clone();
    const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false, depthWrite: false, rotation });
    if (tint) material.color.set(tint);
    const sprite = new THREE.Sprite(material);
    sprite.renderOrder = 5000;
    const unit = (sheet.unit ?? PIXEL) * scale;
    sprite.scale.set(sheet.width * unit, sheet.height * unit, 1);
    if (at) sprite.position.copy(at);
    sprite.userData.dispose = () => texture.dispose();
    addTween(duration, (k) => {
      const frame = loop ? Math.floor((k * duration * FPS) % sheet.frames) : Math.min(sheet.frames - 1, Math.floor(k * sheet.frames));
      texture.repeat.set(1 / sheet.frames, 1 / sheet.rows);
      texture.offset.set(frame / sheet.frames, 1 - 1 / sheet.rows);
      if (fade && k > 0.7) material.opacity = (1 - k) / 0.3;
      move?.(k, sprite.position, sprite);
    }, null, delay, sprite);
    return duration + delay;
  }

  const point = (p) => (typeof p === 'function' ? p() : p);
  const spread = (amount) => (Math.random() - 0.5) * amount;
  const vector = (x, y, z) => new THREE.Vector3(x, y, z);

  // A burst on a spot: n copies, scattered, optionally drifting up or down.
  function bursts(list, centre, { radius = 0, delay = 0 } = {}) {
    for (const burst of list ?? []) {
      const count = burst.n ?? 1;
      for (let i = 0; i < count; i++) {
        let dx = (burst.x ?? 0) + (burst.spread && count > 1 ? spread(burst.spread) : 0);
        let dz = 0;
        let dy = (burst.y ?? 0) + (burst.spread && count > 1 ? spread(burst.spread * 0.6) : 0);
        if (radius) {
          const angle = (i / count) * Math.PI * 2 + Math.random();
          const r = radius * (0.35 + Math.random() * 0.55);
          dx = Math.cos(angle) * r;
          dz = Math.sin(angle) * r;
          dy = 0;
        }
        play(burst.a, {
          scale: burst.s,
          time: burst.time && burst.time * PACE.actionTime,
          tint: burst.tint,
          delay: delay + (burst.at ?? 0) + (count > 1 ? i * 0.04 : 0),
          fade: true,
          move: (k, position, sprite) => {
            const base = point(centre);
            position.set(base.x + dx, base.y + dy - (burst.fall ?? 0) * (k - 0.2), base.z + dz);
            if (burst.fall) sprite.material.rotation = Math.sin(k * 7 + i) * 0.5;
          },
        });
      }
    }
  }

  // Throws copies from `from` to `to`; returns when the first one arrives.
  function travel(spec, from, to, pace = 1) {
    const { a, n = 1, s = 1, speed: base = 12, arc = 0, spin = 0, gap = 0.07, aim = false, wob = 0, tint, trail } = spec;
    const speed = base * pace;
    const start = from.clone();
    const flight = Math.max(0.14, start.distanceTo(point(to)) / speed);
    for (let i = 0; i < n; i++) {
      const offset = wob ? vector(spread(wob), spread(wob * 0.5), spread(wob)) : vector(0, 0, 0);
      const lift = arc * (n > 1 ? 0.5 + (i % 3) * 0.5 : 1);
      const along = (k, position) => {
        position.lerpVectors(start, point(to), k);
        position.addScaledVector(offset, k);
        position.y += Math.sin(k * Math.PI) * lift;
      };
      play(a, {
        scale: s, time: flight, delay: i * gap, tint, loop: true,
        move: (k, position, sprite) => {
          along(k, position);
          if (spin) sprite.material.rotation = spin * k;
          if (aim) sprite.material.rotation = -Math.atan2(point(to).z - start.z, point(to).x - start.x);
        },
      });
      if (trail && i % 3 === 0) {
        for (let t = 1; t <= 3; t++) {
          const spot = vector(0, 0, 0);
          along(t / 4, spot);
          play(trail, { at: spot, scale: s * 0.7, time: 0.25, delay: i * gap + flight * (t / 4), tint, fade: true });
        }
      }
    }
    return flight;
  }

  // Falls from the sky onto a spot.
  function drop({ a, n = 6, s = 1.5 }, centre, radius) {
    for (let i = 0; i < n; i++) {
      const dx = spread(radius * 1.5);
      const dz = spread(radius);
      play(a, {
        scale: s * (0.8 + Math.random() * 0.4), time: 0.3, delay: i * 0.03, loop: true,
        move: (k, position) => {
          const base = point(centre);
          position.set(base.x + dx, 0.4 + (1 - k * k) * 5, base.z + dz);
        },
      });
    }
    return 0.3;
  }

  // Context: from, to, end, radius, targets (friends), follow, duration, onImpact, shake.
  function run(fx, context) {
    const { from, to, end, radius = 1.4, targets, follow, duration, onImpact, shake } = context;
    const land = (centre) => {
      onImpact();
      bursts(fx.hit, centre);
      bursts(fx.area, centre, { radius });
      if (fx.shake) shake?.();
    };

    if (targets) { // rain onto every friend
      for (const at of targets) {
        const drops = fx.rain;
        for (let i = 0; i < drops.n; i++) {
          const dx = spread(1.4);
          play(drops.a, {
            scale: drops.s, time: 0.45, delay: i * 0.07, loop: true,
            move: (k, position) => position.set(at.x + dx, at.y + 2.6 * (1 - k), at.z),
          });
        }
      }
      later(0.55, () => { onImpact(); targets.forEach((at) => bursts(fx.hit, at)); });
      return;
    }
    if (follow) { // aura on the user
      onImpact();
      bursts(fx.hit, follow);
      if (fx.aura) {
        play(fx.aura.a, { scale: fx.aura.s, tint: fx.aura.tint, time: duration, loop: true, fade: true, move: (k, position) => position.copy(follow()) });
      }
      return;
    }
    if (fx.ring) { // spreads out from the user
      const centre = point(from).clone();
      for (const wave of fx.ring) {
        for (let i = 0; i < wave.n; i++) {
          const angle = (i / wave.n) * Math.PI * 2 + (wave.at ?? 0) * 5;
          play(wave.a, {
            scale: wave.s, time: wave.time ?? 0.5, delay: wave.at ?? 0, fade: true,
            move: (k, position) => {
              const r = 0.4 + radius * Math.sqrt(k);
              position.set(centre.x + Math.cos(angle) * r, 0.7, centre.z + Math.sin(angle) * r * 0.8);
            },
          });
        }
      }
      later(0.25, () => land(centre));
      return;
    }

    const target = to ?? end;
    if (fx.fall) {
      later(drop(fx.fall, target, radius), () => land(point(target).clone().setY(0.6)));
    } else if (fx.travel) {
      const flight = travel(fx.travel, from, target, context.speed ?? 1);
      const stream = fx.travel.n > 8 ? Math.min(0.2, fx.travel.n * (fx.travel.gap ?? 0.07) * 0.5) : 0;
      later(flight + stream, () => land(target));
    } else {
      // Contact moves: the pictures start at once and the damage lands with them.
      bursts(fx.hit, target);
      bursts(fx.area, target, { radius });
      later(0.16, () => { onImpact(); if (fx.shake) shake?.(); });
    }
  }

  // A few leaves kicked up while walking through tall grass.
  function rustle(x, z, y = 0) {
    play('gbaGrass', { at: new THREE.Vector3(x, y + 0.45, z + 0.3), time: 0.3 });
    for (let i = 0; i < 1; i++) {
      const side = spread(0.9);
      play('leaf', {
        scale: 0.32, time: 0.35, tint: '#7ad65a', fade: true,
        move: (k, position, sprite) => {
          position.set(x + side * (0.4 + k), 0.2 + Math.sin(k * Math.PI) * 0.5, z + 0.1);
          sprite.material.rotation = k * 6 * (i ? 1 : -1);
        },
      });
    }
  }

  // Flames on patches of burning grass.
  function ignite(spots) {
    spots.slice(0, 14).forEach((spot, i) => {
      const at = new THREE.Vector3(spot.x, spot.y + 0.4, spot.z);
      play('ember', { at, scale: 0.8, time: 0.8, delay: (i % 4) * 0.06, loop: true, fade: true });
      if (i % 3 === 0) play('puff', { at: at.clone().add(new THREE.Vector3(0, 0.5, 0)), scale: 0.45, time: 0.5, delay: 0.55, fade: true });
    });
  }

  // Something breaking apart.
  function shatter(at, debris, pieces = 7) {
    play('puff', { at, scale: 0.6, time: 0.35, fade: true });
    for (let i = 0; i < pieces; i++) {
      const dx = spread(2.2);
      const dz = spread(1.4);
      play(debris, {
        scale: debris === 'leaf' ? 0.6 : 1.1, time: 0.55, fade: true, loop: true, tint: debris === 'leaf' ? '#7ad65a' : undefined,
        move: (k, position) => position.set(at.x + dx * k, at.y + Math.sin(k * Math.PI) * 1.4 - k * 0.4, at.z + dz * k),
      });
    }
  }

  // The flash every hit gets, bigger when it is super effective or critical.
  function impact(at, multiplier, critical) {
    if (multiplier > 1) {
      play('superImpact', { at, scale: 0.85, time: 0.35, fade: true });
      play('starBurst', { at, scale: 0.7, time: 0.4, delay: 0.05, fade: true });
    } else {
      play('impact', { at: at.clone().add(vector(spread(0.5), spread(0.4), 0)), scale: multiplier < 1 ? 0.35 : 0.5, time: 0.2 });
    }
    if (critical) play('bigImpact', { at, scale: 0.75, time: 0.45, delay: 0.05, fade: true });
  }

  function flat(geometry, color, opacity) {
    const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }));
    mesh.rotation.x = -Math.PI / 2;
    mesh.renderOrder = 2;
    return mesh;
  }

  // A red shape on the floor that fills up before an attack lands there.
  // shape: { shape: circle|ring|line|cone, x, z, y, radius, inner, length, width, angle, dirX, dirZ }
  function warn(shape, delay, done) {
    const group = new THREE.Group();
    const red = '#ff3b30';
    let area;
    let fill;
    let grow;
    if (shape.shape === 'ring') {
      area = new THREE.RingGeometry(shape.inner, shape.radius, 48);
      fill = flat(new THREE.RingGeometry(shape.inner, shape.radius, 48), red, 0.4);
      grow = (k) => { fill.material.opacity = 0.1 + 0.4 * k; };
      group.add(flat(new THREE.RingGeometry(shape.inner - 0.06, shape.inner, 48), red, 0.95));
      group.add(flat(new THREE.RingGeometry(shape.radius - 0.08, shape.radius, 48), red, 0.95));
    } else if (shape.shape === 'line') {
      area = new THREE.PlaneGeometry(shape.length, shape.width).translate(shape.length / 2, 0, 0);
      const strip = new THREE.PlaneGeometry(shape.length, shape.width).translate(shape.length / 2, 0, 0);
      fill = flat(strip, red, 0.4);
      grow = (k) => fill.scale.set(Math.max(0.01, k), 1, 1);
      for (const side of [-1, 1]) {
        group.add(flat(new THREE.PlaneGeometry(shape.length, 0.06).translate(shape.length / 2, side * (shape.width / 2), 0), red, 0.95));
      }
    } else if (shape.shape === 'cone') {
      const half = (shape.angle * Math.PI) / 360;
      area = new THREE.CircleGeometry(shape.length, 32, -half, half * 2);
      fill = flat(new THREE.CircleGeometry(shape.length, 32, -half, half * 2), red, 0.4);
      grow = (k) => fill.scale.setScalar(Math.max(0.01, k));
      group.add(flat(new THREE.RingGeometry(shape.length - 0.08, shape.length, 32, 1, -half, half * 2), red, 0.95));
    } else {
      area = new THREE.CircleGeometry(shape.radius, 40);
      fill = flat(new THREE.CircleGeometry(shape.radius, 40), red, 0.4);
      grow = (k) => fill.scale.setScalar(Math.max(0.01, k));
      group.add(flat(new THREE.RingGeometry(shape.radius - 0.08, shape.radius, 40), red, 0.95));
    }
    const ghost = flat(area, red, 0.16);
    group.add(ghost, fill);
    group.position.set(shape.x, (shape.y ?? 0) + 0.04, shape.z);
    if (shape.dirX !== undefined) group.rotation.y = Math.atan2(-shape.dirZ, shape.dirX);
    group.traverse((o) => { if (o.material) { o.material.depthTest = false; o.renderOrder = 4; } });
    // It blinks faster as the moment comes.
    addTween(delay, (k) => {
      grow(k);
      ghost.material.opacity = 0.12 + (k > 0.7 ? 0.14 * Math.abs(Math.sin(k * 40)) : 0);
    }, done, 0, group);
  }

  // Earth thrown up by something tunnelling.
  function dirt(x, z, y = 0) {
    play('puffBrown', { at: new THREE.Vector3(x, y + 0.2, z + 0.15), scale: 0.5, time: 0.4, fade: true });
    play('rockBits', {
      scale: 0.7, time: 0.35, fade: true,
      move: (k, position) => position.set(x, y + 0.2 + Math.sin(k * Math.PI) * 0.6, z + 0.2),
    });
  }

  // A small puff at the feet; size makes it a bigger one.
  function dust(x, z, y = 0, size = 1) {
    play('puffBrown', { at: new THREE.Vector3(x, y + 0.12 * size, z + 0.12), scale: 0.2 * size, time: 0.28 * Math.sqrt(size), fade: true });
  }

  // Rings on the water around a swimmer.
  function ripple(x, z, liquid) {
    play('gbaRipple', { at: new THREE.Vector3(x, 0.3, z + 0.15), scale: 1.2, time: 0.5, tint: liquid === 'lava' ? '#ffb070' : undefined });
  }

  function remove(item) {
    if (!item.object) return;
    scene.remove(item.object);
    item.object.traverse((o) => { o.userData.dispose?.(); o.material?.dispose(); if (o.isMesh) o.geometry.dispose(); });
  }

  function update(dt) {
    const running = active;
    active = [];
    const keep = running.filter((item) => {
      if (item.delay > 0) { item.delay -= dt; return true; }
      item.time += dt;
      const k = Math.min(1, item.time / item.duration);
      if (item.object) item.object.visible = true;
      item.tick(k);
      if (k < 1) return true;
      remove(item);
      item.done?.();
      return false;
    });
    active = keep.concat(active); // done() may have added new effects
    roles.update(dt);
  }

  function clear() {
    roles.clear();
    active.forEach(remove);
    active = [];
  }

  return { run, impact, rustle, ignite, shatter, warn, dirt, dust, ripple, roles, update, clear };
}
