// Draws where every Pokemon is heading and whom it is after, over the 3D scene.
import * as THREE from 'three';
import { MOVES } from './content/index.js';

const SVG = 'http://www.w3.org/2000/svg';

export function createOrders(svg, toScreen, heightAt = () => 0) {
  const layers = new Map();
  let marks = null; // the rings under the Pokemon you control and under the enemy pointed at

  function shape(parent, tag, className) {
    const node = document.createElementNS(SVG, tag);
    node.setAttribute('class', className);
    parent.append(node);
    return node;
  }

  function layerFor(hero) {
    let layer = layers.get(hero);
    if (!layer) {
      const group = shape(svg, 'g', 'order');
      group.style.color = hero.def.color;
      layer = {
        group,
        range: shape(group, 'polygon', 'range'),
        casing: shape(group, 'path', 'casing'),
        walk: shape(group, 'path', 'walk'),
        shot: shape(group, 'path', 'shot'),
        spot: shape(group, 'polygon', 'spot'),
        reticle: shape(group, 'polygon', 'reticle'),
      };
      layers.set(hero, layer);
    }
    return layer;
  }

  const floor = (x, z) => toScreen(new THREE.Vector3(x, heightAt(x, z) + 0.05, z));

  // A circle lying on the floor, as screen points.
  const circle = (x, z, radius) => Array.from({ length: 36 }, (_, i) => {
    const a = (i / 36) * Math.PI * 2;
    const p = floor(x + Math.cos(a) * radius, z + Math.sin(a) * radius);
    return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  }).join(' ');

  const line = (a, b) => `M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  const show = (node, visible) => { node.style.display = visible ? '' : 'none'; };

  function clear() {
    layers.forEach((layer) => layer.group.remove());
    layers.clear();
    marks?.group.remove();
    marks = null;
  }

  function mark(game, hover) {
    if (!marks) {
      const group = shape(svg, 'g', 'marks');
      marks = { group, casing: shape(group, 'polygon', 'you-casing'), you: shape(group, 'polygon', 'you'), hover: shape(group, 'polygon', 'hover') };
    }
    const hero = game.selected;
    const on = game.state === 'playing' && hero && !hero.dead;
    show(marks.casing, on);
    show(marks.you, on);
    if (on) {
      const points = circle(hero.x, hero.z, hero.radius + 0.12);
      marks.casing.setAttribute('points', points);
      marks.you.setAttribute('points', points);
    }
    const target = game.state === 'playing' && hover && !hover.dead ? hover : null;
    show(marks.hover, target);
    if (target) marks.hover.setAttribute('points', circle(target.x, target.z, target.radius + 0.15));
  }

  // drag: { hero, moved, enemy, spot } while the mouse is pulling an order out.
  function update(game, drag, hover) {
    mark(game, hover);
    for (const hero of game.heroes) {
      const layer = layerFor(hero);
      const aiming = drag && drag.hero === hero && drag.moved;
      let plan = game.plan(hero);
      let moveId = hero.queued?.id ?? hero.armed ?? hero.def.basic;
      if (aiming) {
        moveId = hero.armed ?? hero.def.basic;
        if (drag.friend) plan = { target: drag.friend, stand: game.standFor(hero, drag.friend, hero.def.healer), friendly: true };
        else if (drag.enemy) plan = { target: drag.enemy, stand: game.standFor(hero, drag.enemy, moveId) };
        else plan = drag.spot ? { target: null, stand: drag.spot } : null;
      }
      show(layer.group, !hero.dead && game.state === 'playing' && (plan || aiming));
      if (hero.dead) continue;

      layer.group.classList.toggle('selected', hero === game.selected);
      layer.group.classList.toggle('aiming', Boolean(aiming));

      // How far this Pokemon can attack from, shown around where it will stand.
      const at = plan?.stand ?? hero;
      show(layer.range, aiming);
      if (aiming) layer.range.setAttribute('points', circle(at.x, at.z, MOVES[moveId].range + hero.radius + 0.45));

      const walking = plan && Math.hypot(plan.stand.x - hero.x, plan.stand.z - hero.z) > 0.2;
      const feet = floor(hero.x, hero.z);
      const stand = plan ? floor(plan.stand.x, plan.stand.z) : feet;
      show(layer.walk, walking);
      show(layer.casing, walking);
      show(layer.spot, walking);
      if (walking) {
        const d = line(feet, stand);
        layer.walk.setAttribute('d', d);
        layer.casing.setAttribute('d', d);
        layer.spot.setAttribute('points', circle(plan.stand.x, plan.stand.z, 0.35));
      }

      const target = plan?.target;
      layer.group.classList.toggle('friendly', Boolean(plan?.friendly));
      show(layer.shot, target);
      show(layer.reticle, target);
      if (target) {
        const from = toScreen(new THREE.Vector3(plan.stand.x, heightAt(plan.stand.x, plan.stand.z) + hero.lift + hero.height * 0.5, plan.stand.z));
        layer.shot.setAttribute('d', line(from, toScreen(game.chest(target))));
        // Stack one ring per attacker so you can see who is on this enemy.
        const index = game.heroes.indexOf(hero);
        layer.reticle.setAttribute('points', circle(target.x, target.z, target.radius + 0.25 + index * 0.09));
      }
    }
  }

  return { update, clear };
}
