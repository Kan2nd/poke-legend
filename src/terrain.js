// The shape of a battlefield: raised ledges with ramps, pools of water or lava, and how
// each kind of Pokemon may cross them. Shared by the scenery (arena.js) and the battle.
//
// A ledge is raised ground at the back of the field. Its front edge is a one-way drop, as
// on Kanto's routes: you can hop down it but not climb it; the ramp is the way up.
// walk: needs the ramps and keeps out of liquid      swim: may also enter its liquid
// hover, fly: cross anything
import { BOUNDS } from './bounds.js';

const CELL = 0.5;
const X0 = BOUNDS.minX - 0.5;
const Z0 = BOUNDS.minZ - 0.5;
const COLS = Math.ceil((BOUNDS.maxX - BOUNDS.minX + 1) / CELL);
const ROWS = Math.ceil((BOUNDS.maxZ - BOUNDS.minZ + 1) / CELL);
const STEP_UP = 0.6; // the most a walker climbs between two cells
export const RAMP_DEPTH = 2.0;

export function createTerrain(theme = {}, layout = {}) {
  const height = theme.ledgeHeight ?? 0;
  const terraces = height ? (layout.terraces ?? []).map((t) => ({ ...t, h: height })) : [];
  const ramps = terraces.flatMap((t) => t.ramps.map(([x0, x1]) => ({ x0, x1, z0: t.z1, z1: t.z1 + RAMP_DEPTH, h: t.h })));
  const liquid = theme.pools ?? null; // 'water' or 'lava'
  const pools = liquid ? layout.pools ?? [] : [];

  function heightAt(x, z) {
    for (const t of terraces) if (x >= t.x0 && x <= t.x1 && z >= t.z0 && z <= t.z1) return t.h;
    for (const r of ramps) if (x >= r.x0 && x <= r.x1 && z > r.z0 && z <= r.z1) return r.h * (1 - (z - r.z0) / (r.z1 - r.z0));
    return 0;
  }
  const inPool = (x, z, grow = 0) => pools.some((p) => x >= p.x0 - grow && x <= p.x1 + grow && z >= p.z0 - grow && z <= p.z1 + grow);
  // Single trees standing in the field are solid for all but fliers.
  const trees = theme.wall && theme.trees !== false ? (layout.trees ?? []).map(([x, z]) => ({ x, z, radius: 0.55 })) : [];

  // ---- the grid --------------------------------------------------------------
  const cx = (c) => X0 + (c + 0.5) * CELL;
  const cz = (r) => Z0 + (r + 0.5) * CELL;
  const colOf = (x) => Math.max(0, Math.min(COLS - 1, Math.floor((x - X0) / CELL)));
  const rowOf = (z) => Math.max(0, Math.min(ROWS - 1, Math.floor((z - Z0) / CELL)));
  const cells = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const x = cx(c);
      const z = cz(r);
      const inside = x >= BOUNDS.minX - 0.01 && x <= BOUNDS.maxX + 0.01 && z >= BOUNDS.minZ - 0.01 && z <= BOUNDS.maxZ + 0.01;
      cells.push({ c, r, x, z, h: heightAt(x, z), liquid: liquid && inPool(x, z, 0.1) ? liquid : null, inside, blocked: false });
    }
  }
  const cell = (c, r) => (c < 0 || r < 0 || c >= COLS || r >= ROWS ? null : cells[r * COLS + c]);
  const cellAt = (x, z) => cell(colOf(x), rowOf(z));
  // Water as the battle sees it: whole cells, a little wider than the painted pool.
  const liquidAt = (x, z) => cellAt(x, z).liquid;

  // Rocks and bushes are solid for everything but fliers. list: [{ x, z, radius }]
  function setBlockers(list) {
    const solid = [...trees, ...list];
    for (const k of cells) {
      k.blocked = solid.some((b) => Math.hypot(k.x - b.x, k.z - b.z) < b.radius + 0.2);
    }
  }
  setBlockers([]);

  const stands = (way, k) => k && k.inside && (way.mode === 'fly' || ((!k.liquid || way.mode === 'hover' || way.wades === k.liquid) && !k.blocked));

  // Can this traveller go straight from cell a to its neighbour b?
  function link(way, a, b) {
    if (!stands(way, b)) return false;
    if (way.mode === 'fly' || way.mode === 'hover') return true;
    const rise = b.h - a.h;
    if (rise > STEP_UP) return false; // a cliff face
    if (rise < -STEP_UP) return b.r > a.r; // hop down a ledge, only forwards
    return true;
  }

  // Whether a short move between two points is allowed (used after every step).
  function allowed(way, ax, az, bx, bz) {
    const a = cellAt(ax, az);
    const b = cellAt(bx, bz);
    if (a === b) return stands(way, b) || !stands(way, a); // stuck already: let it out
    return link(way, a, b) || !stands(way, a);
  }

  // ---- finding a way -----------------------------------------------------------
  const NEIGHBOURS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];

  // Returns world points from `from` towards `to`, ending as near to `to` as can be reached.
  function path(way, from, to) {
    const start = cellAt(from.x, from.z);
    const goal = cellAt(to.x, to.z);
    if (way.mode === 'fly' || start === goal) return [{ x: to.x, z: to.z }];
    const cost = new Map([[start, 0]]);
    const came = new Map();
    const open = [start];
    const guess = (k) => Math.hypot(k.c - goal.c, k.r - goal.r);
    let best = start;
    let bestGap = guess(start);
    let rounds = 0;
    while (open.length && rounds++ < 1200) {
      let pick = 0;
      for (let i = 1; i < open.length; i++) {
        if (cost.get(open[i]) + guess(open[i]) < cost.get(open[pick]) + guess(open[pick])) pick = i;
      }
      const here = open.splice(pick, 1)[0];
      const gap = guess(here);
      if (gap < bestGap) { best = here; bestGap = gap; }
      if (here === goal) break;
      for (const [dc, dr, step] of NEIGHBOURS) {
        const next = cell(here.c + dc, here.r + dr);
        if (!next || !link(way, here, next)) continue;
        // No cutting corners past something solid.
        if (dc && dr && (!link(way, here, cell(here.c + dc, here.r)) || !link(way, here, cell(here.c, here.r + dr)))) continue;
        const total = cost.get(here) + step;
        if (total >= (cost.get(next) ?? Infinity)) continue;
        cost.set(next, total);
        came.set(next, here);
        if (!open.includes(next)) open.push(next);
      }
    }
    const chain = [];
    for (let k = best; k && k !== start; k = came.get(k)) chain.unshift(k);
    const points = chain.map((k) => ({ x: k.x, z: k.z }));
    if (best === goal) points[points.length - 1] = { x: to.x, z: to.z };
    return smooth(way, from, points);
  }

  // Drops corners that can be walked past in a straight line.
  function clear(way, a, b) {
    const length = Math.hypot(b.x - a.x, b.z - a.z);
    const steps = Math.ceil(length / (CELL * 0.5));
    let px = a.x;
    let pz = a.z;
    for (let i = 1; i <= steps; i++) {
      const x = a.x + ((b.x - a.x) * i) / steps;
      const z = a.z + ((b.z - a.z) * i) / steps;
      const p = cellAt(px, pz);
      const q = cellAt(x, z);
      if (p !== q && !link(way, p, q)) return false;
      px = x;
      pz = z;
    }
    return true;
  }
  function smooth(way, from, points) {
    const out = [];
    let at = from;
    let i = 0;
    while (i < points.length) {
      let far = i;
      for (let j = points.length - 1; j > i; j--) if (clear(way, at, points[j])) { far = j; break; }
      out.push(points[far]);
      at = points[far];
      i = far + 1;
    }
    return out;
  }

  // The nearest place this traveller may stand.
  function nearestStand(way, x, z) {
    const here = cellAt(x, z);
    if (stands(way, here)) return { x, z };
    let best = null;
    for (const k of cells) {
      if (!stands(way, k)) continue;
      const d = Math.hypot(k.x - x, k.z - z);
      if (!best || d < best.d) best = { d, x: k.x, z: k.z };
    }
    return best ?? { x, z };
  }

  return { terraces, ramps, pools, trees, liquid, heightAt, liquidAt, inPool, allowed, path, setBlockers, nearestStand, cellAt };
}
