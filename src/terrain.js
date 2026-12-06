// The shape of a battlefield: raised ledges with ramps, pools of water or lava, and how
// each kind of Pokemon may cross them. Shared by the scenery (arena.js) and the battle.
//
// A ledge is raised ground at the back of the field. Its front edge is a one-way drop, as
// on Kanto's routes: you can hop down it but not climb it; the ramp is the way up.
// walk, swim: need the ramps, and enter only the liquid they can cross (way.wades)
// hover, fly: cross anything          dwell: lives in one liquid (way.home) and stays in it
import { BOUNDS } from './bounds.js';
import { SQUARE } from './content/themes.js';
import { DECOR, shapeOf } from './content/decor.js';
import { corridor } from './content/routes.js';

const CELL = 0.5;
const X0 = BOUNDS.minX - 0.5;
const Z0 = BOUNDS.minZ - 0.5;
const COLS = Math.ceil((BOUNDS.maxX - BOUNDS.minX + 1) / CELL);
const ROWS = Math.ceil((BOUNDS.maxZ - BOUNDS.minZ + 1) / CELL);
const STEP_UP = 0.6; // the most a walker climbs between two cells
export const RAMP_DEPTH = 2.0;

// The floor a standing picture takes up: its base, and a little behind it, which it hides.
export function footprint(x, z, rows) {
  const half = (rows[0].length * SQUARE) / 2 - 0.1;
  return { x0: x - half, x1: x + half, z0: z - (rows.length > 2 ? 1 : 0.6), z1: z + 0.3 };
}
export const overlaps = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.z0 < b.z1 && a.z1 > b.z0;
const SMALL = [[0]]; // a thing one map square wide
// Free ground between things standing behind the field, so a place never looks crammed: two squares
// between two buildings, one between a building and anything small, half a square between small things.
const YARD = 2.1;
const NEAR = 1.05;
const LOOSE = 0.55;
const SIDE = 0.35; // what a building keeps clear at each side of its plot
const HEADLAND = 3.5; // plots nearer than this are one piece of land
// Where else to try, nearest first, when a thing's own spot is taken.
const NUDGES = [-4, -3, -2, -1, 0, 1, 2, 3, 4].flatMap((c) => [-3, -2, -1, 0, 1, 2, 3].map((r) => [(c * SQUARE) / 2, (r * SQUARE) / 2]))
  .sort((a, b) => Math.hypot(...a) - Math.hypot(...b));

export function createTerrain(theme = {}, layout = {}) {
  const height = theme.ledgeHeight ?? 0;
  // A ledge is a plateau: it runs back past the top of the picture, and on past a side of the
  // field it touches, so everything standing behind or beside the field is on the same height.
  const FAR = 26;
  const terraces = height ? (layout.terraces ?? []).map((t) => ({
    ...t, h: height, z0: -FAR, x0: t.x0 <= BOUNDS.minX ? -FAR : t.x0, x1: t.x1 >= BOUNDS.maxX ? FAR : t.x1,
  })) : [];
  const ramps = terraces.flatMap((t) => t.ramps.map(([x0, x1]) => ({ x0, x1, z0: t.z1, z1: t.z1 + RAMP_DEPTH, h: t.h })));
  const liquid = theme.pools ?? null; // 'water' or 'lava'
  const pools = liquid ? layout.pools ?? [] : [];

  function heightAt(x, z) {
    for (const t of terraces) if (x >= t.x0 && x <= t.x1 && z >= t.z0 && z <= t.z1) return t.h;
    for (const r of ramps) if (x >= r.x0 && x <= r.x1 && z > r.z0 && z <= r.z1) return r.h * (1 - (z - r.z0) / (r.z1 - r.z0));
    return 0;
  }
  const inPool = (x, z, grow = 0) => pools.some((p) => x >= p.x0 - grow && x <= p.x1 + grow && z >= p.z0 - grow && z <= p.z1 + grow);
  // ---- room for things: each stands on its own floor, never across a cliff, ramp or pond ------
  const edges = [
    ...terraces.map((t) => ({ x0: t.x0 - 0.2, x1: t.x1 + 0.2, z0: t.z1 - 0.45, z1: t.z1 + 0.5 })),
    // the open sides of a ledge
    ...terraces.flatMap((t) => [t.x0, t.x1].filter((x) => x > BOUNDS.minX && x < BOUNDS.maxX)
      .map((x) => ({ x0: x - 0.4, x1: x + 0.4, z0: -FAR, z1: t.z1 }))),
    ...ramps.map((r) => ({ x0: r.x0 - 0.2, x1: r.x1 + 0.2, z0: r.z0 - 0.4, z1: r.z1 + 0.4 })),
    ...pools.map((p) => ({ x0: p.x0 - 0.25, x1: p.x1 + 0.25, z0: p.z0 - 0.2, z1: p.z1 + 0.6 })),
  ];
  // Every sprite has a box of its own, the floor it stands on: { x0, x1, z0, z1, kind }.
  const taken = [];
  // The roads running out of the field: nothing may stand on one, and it is dry land across any sea.
  const openings = Object.values(layout.openings ?? {});
  const roads = openings.map((o) => corridor(o, 0.1));
  // A tree just in front of a sideways road would be drawn over it, so the verge there is wider.
  const verges = openings.map((o) => {
    const verge = corridor(o, 0.4);
    if (o.side === 'W' || o.side === 'E') verge.z1 += 1.6;
    return verge;
  });
  const onRoad = (rect) => roads.some((road) => overlaps(rect, road));
  const level = (rect) => !edges.some((e) => overlaps(rect, e));
  const inField = (x, z) => x >= BOUNDS.minX + 0.6 && x <= BOUNDS.maxX - 0.6 && z >= BOUNDS.minZ + 0.5 && z <= BOUNDS.maxZ - 0.3;
  // Claims the free spot nearest [x, z] for a picture of these map squares, or null if there is none.
  function settle(x, z, rows, ok = () => true, kind = 'prop') {
    for (const [dx, dz] of NUDGES) {
      const rect = footprint(x + dx, z + dz, rows);
      if (!level(rect) || onRoad(rect) || taken.some((other) => overlaps(rect, other)) || coversBuilding(rect, z + dz, rows) || !ok(x + dx, z + dz)) continue;
      taken.push(Object.assign(rect, { kind }));
      return [x + dx, z + dz];
    }
    return null;
  }
  // Things drawn behind the field (a house, a ship) claim their ground first, so no wall hides
  // them. The biggest are placed first; the rest move along until their picture is clear of the
  // others and stands wholly on one floor. One with no room is left out. A building also keeps
  // some room free at each side.
  const widened = (rect, by) => ({ ...rect, x0: rect.x0 - by, x1: rect.x1 + by });
  const behind = [];
  const planned = (layout.behind ?? []).map((thing) => ({ ...thing, rows: shapeOf(thing.name), afloat: Boolean(DECOR[thing.name].afloat) }))
    .sort((a, b) => b.rows.length * b.rows[0].length - a.rows.length * a.rows[0].length);
  const isBuilding = (thing) => thing.rows.length > 2;
  const halfOf = (thing) => (thing.rows[0].length * SQUARE) / 2;
  const gapBetween = (a, b) => (isBuilding(a) && isBuilding(b) ? YARD : isBuilding(a) || isBuilding(b) ? NEAR : LOOSE);
  // A house, tower or cave mouth stands well back from a road and from the end or a step of a
  // ledge, so it never leans over a gap.
  const CLEAR = 0.9;
  const roomOf = (thing) => (!thing.afloat && thing.rows[0].length >= 3 && thing.rows.length >= 2 ? CLEAR : 0.05);
  const shelfAt = (x) => terraces.find((t) => x >= t.x0 && x <= t.x1)?.z1 ?? null;
  const evenGround = (x, reachX) => {
    for (let at = x - reachX; at < x + reachX; at += 0.2) if (shelfAt(at) !== shelfAt(x)) return false;
    return shelfAt(x + reachX) === shelfAt(x);
  };
  for (const thing of planned) {
    const half = halfOf(thing);
    for (let step = 0; step <= 28; step++) {
      const x = thing.x + (step % 2 ? 1 : -1) * Math.ceil(step / 2) * 0.5;
      const clear = Math.abs(x) + half <= 10.8
        && !behind.some((other) => Math.abs(other.x - x) < half + halfOf(other) + gapBetween(thing, other))
        && !pools.some((p) => overlaps(footprint(x, thing.z, thing.rows), p))
        && !onRoad(widened(footprint(x, thing.z, thing.rows), roomOf(thing)))
        && evenGround(x, half + roomOf(thing) - 0.15);
      if (!clear) continue;
      behind.push({ ...thing, x });
      break;
    }
  }
  const reserved = behind.map((thing) => {
    const base = footprint(thing.x, thing.z, thing.rows);
    const side = isBuilding(thing) ? SIDE : 0;
    return { x0: base.x0 - side, x1: base.x1 + side, z0: thing.z - 2.4, z1: base.z1, kind: isBuilding(thing) ? 'building' : 'backdrop' };
  });
  taken.push(...reserved);
  // A lamp or post set at a fixed spot is left out where it would stand across a house or a ship.
  // Lamps come as a pair: if one has no room, neither is put up.
  const blocked = (f) => f.name === 'lamp' && behind.some((b) => Math.abs(b.x - f.x) < halfOf(b) + 0.3);
  const lit = !(layout.fixed ?? []).some(blocked);
  const fixed = (layout.fixed ?? []).filter((f) => f.name !== 'lamp' || lit);
  // A standing picture covers the ground behind its own feet; none may do that to a building.
  const reach = (rows) => rows.length * SQUARE * 1.2;
  // Where a scene has a sea round it, each thing gets its own plot of land: wider than it is,
  // with a front yard, and running back as far as its picture reaches. A ship is the other way
  // round: it gets water under it.
  const plot = (thing, side, back, front) => ({ x0: thing.x - halfOf(thing) - side, x1: thing.x + halfOf(thing) + side, z0: thing.z - back, z1: thing.z + front });
  // Plots close to each other join into one headland, so no sliver of sea is left between them.
  const lots = [];
  // (Seen from the camera, land far back draws in towards the middle while a standing picture
  // does not, so a building needs ground well past its own sides or the sea shows under its roof.)
  // Beside lava a building's ground runs back out of sight, so no molten rock is ever behind its roof.
  const backOf = (thing) => (!isBuilding(thing) ? reach(thing.rows) + 0.6 : theme.pools === 'lava' ? 30 : reach(thing.rows) + 1.4);
  behind.filter((thing) => !thing.afloat).map((thing) => plot(thing, isBuilding(thing) ? 2.4 : 0.5, backOf(thing), 1.1))
    .sort((a, b) => a.x0 - b.x0)
    .forEach((next) => {
      const last = lots.at(-1);
      if (last && next.x0 - last.x1 < HEADLAND) Object.assign(last, { x1: Math.max(last.x1, next.x1), z0: Math.min(last.z0, next.z0), z1: Math.max(last.z1, next.z1) });
      else lots.push(next);
    });
  const docks = behind.filter((thing) => thing.afloat).map((thing) => plot(thing, 0.5, reach(thing.rows), 0.2));
  const within = (x, z, a) => x >= a.x0 && x <= a.x1 && z >= a.z0 && z <= a.z1;
  // Whether the scene's sea (theme.water) is really water at this spot.
  const seaAt = (x, z) => Boolean(theme.water) && !roads.some((road) => within(x, z, road)) && (docks.some((d) => within(x, z, d))
    || (theme.water.some(([x0, z0, x1, z1]) => x >= x0 && x <= x1 && z >= z0 && z <= z1) && !lots.some((l) => within(x, z, l))));
  function coversBuilding(rect, z, rows) {
    return behind.some((b) => {
      const base = footprint(b.x, b.z, b.rows);
      return isBuilding(b) && rect.x1 > base.x0 && rect.x0 < base.x1 && z - reach(rows) < b.z + 0.3;
    });
  }
  // Whether a picture standing here would be drawn across the face of a ledge. Seen from the
  // camera, a thing standing in front of a ledge covers the ground well behind its own feet.
  const hidesLedge = (rect, z, rows) => terraces.some((t) => rect.x1 > t.x0 && rect.x0 < t.x1 && z > t.z1 - 0.2 && z < t.z1 + reach(rows));
  // A tree of the wall round the field: they may touch each other, but never straddle an edge
  // or stand where they would cover a ledge.
  function border(x, z, rows) {
    const rect = footprint(x, z, rows);
    if (!level({ ...rect, z0: z - 0.2, z1: z + 0.2 }) || hidesLedge(rect, z, rows)) return false;
    if (reserved.some((other) => overlaps(rect, other)) || verges.some((verge) => overlaps(rect, verge))) return false;
    taken.push(Object.assign(rect, { kind: 'wall' }));
    return true;
  }
  const blocks = (theme.breakables ? layout.blocks ?? [] : []).map(([x, z]) => settle(x, z, SMALL, inField, 'rock')).filter(Boolean);
  // Single trees standing in the field are solid for all but fliers. (Drawn a touch in front of their spot.)
  const trees = (theme.wall && theme.trees !== false ? layout.trees ?? [] : [])
    .map(([x, z]) => settle(x, z + 0.2, theme.wall.rows, inField, 'tree')).filter(Boolean).map(([x, z]) => ({ x, z: z - 0.2, radius: 0.55 }));
  const sign = theme.sign && layout.sign ? settle(...layout.sign, theme.sign, () => true, 'sign') : null;
  // The zone's own solid things: graves, crates, crystals.
  const solids = (layout.solids ?? []).map(({ x, z, name }) => {
    const spot = settle(x, z + 0.2, SMALL, inField, 'solid');
    return spot ? { name, x: spot[0], z: spot[1] - 0.2, radius: 0.45 } : null;
  }).filter(Boolean);
  // Tall grass leaves cliffs, ramps, ponds and the feet of things clear.
  const bare = (x, z) => !level({ x0: x, x1: x, z0: z, z1: z }) || taken.some((r) => x > r.x0 && x < r.x1 && z > r.z0 + 0.3 && z < r.z1);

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
      cells.push({ c, r, x, z, h: heightAt(x, z), liquid: liquid && inPool(x, z, 0.1) ? liquid : null, deep: Boolean(liquid) && inPool(x, z, -0.3), inside, blocked: false });
    }
  }
  const cell = (c, r) => (c < 0 || r < 0 || c >= COLS || r >= ROWS ? null : cells[r * COLS + c]);
  const cellAt = (x, z) => cell(colOf(x), rowOf(z));
  // Water as the battle sees it: whole cells, a little wider than the painted pool.
  const liquidAt = (x, z) => cellAt(x, z).liquid;
  // Where a lurker may be: well inside a pool.
  const dwellSpots = () => cells.filter((k) => k.inside && k.deep && k.liquid).map(({ x, z }) => ({ x, z }));

  // Rocks and bushes are solid for everything but fliers. list: [{ x, z, radius }]
  function setBlockers(list) {
    const solid = [...trees, ...solids, ...list];
    for (const k of cells) {
      k.blocked = solid.some((b) => Math.hypot(k.x - b.x, k.z - b.z) < b.radius + 0.2);
    }
  }
  setBlockers([]);

  // (a lurker, mode 'dwell', never leaves its pool, and keeps off the rim so it is seen in it)
  const stands = (way, k) => k && k.inside && (way.mode === 'dwell' ? k.deep && k.liquid === way.home
    : way.mode === 'fly' || ((!k.liquid || way.mode === 'hover' || way.wades?.includes(k.liquid)) && !k.blocked));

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
      if (p !== q) {
        if (!link(way, p, q)) return false;
        // a diagonal step must not cut the corner of something solid
        if (p.c !== q.c && p.r !== q.r && (!link(way, p, cell(p.c, q.r)) || !link(way, p, cell(q.c, p.r)))) return false;
      }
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

  return { terraces, ramps, pools, trees, solids, behind, fixed, lots, seaAt, depth: theme.quay?.depth ?? 0, boxes: taken, blocks, sign, edges, settle, border, bare, liquid, heightAt, liquidAt, inPool, dwellSpots, allowed, path, setBlockers, nearestStand, cellAt };
}
