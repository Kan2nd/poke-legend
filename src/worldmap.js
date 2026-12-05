// The world maps of Kanto and Johto, assembled from FireRed map squares. Each big zone owns the land nearest
// to it; its place on the map comes from `map` in its area file (in map squares).
import { square, stamp, cutOut } from './tiles.js';

export const MAP_WIDTH = 62;
export const MAP_HEIGHT = 42;
const SIZE = 16;

// Each region's coast, its one island, towns (for labels), roads, the sea route to the island
// (dashed) and any lava pools. Positions are in map squares.
export const MAPS = {
  Kanto: {
    mainland: [[3, 4], [9, 2], [22, 3], [31, 2], [41, 2], [50, 1], [58, 4], [60, 11], [58, 18], [60, 24], [55, 30],
      [47, 31], [44, 28], [40, 29], [38, 32], [32, 29], [25, 31], [20, 33], [12, 31], [5, 30], [4, 24], [2, 15]],
    island: { x: 25, y: 37.4, rx: 8, ry: 3.8 }, // Cinnabar
    // [x, y, side its name goes]; a town with no side is where a big zone's marker stands.
    towns: {
      Pallet: [17, 31, 'right'], Viridian: [17, 19, 'right'], Pewter: [17, 7, 'above'], Cerulean: [40, 7, 'above'],
      Saffron: [40, 16, 'left'], Fuchsia: [46, 28, 'below'], 'Indigo Plateau': [7, 4, 'right'],
    },
    // Routes run straight across or straight down, as on the games' own town map.
    roads: [
      [[17, 31], [17, 7]], [[17, 7], [50, 7]], [[40, 7], [40, 24]], [[40, 16], [52, 16]],
      [[17, 19], [7, 19], [7, 4]], [[52, 16], [52, 28], [46, 28]],
    ],
    sea: [[17, 32], [17, 37], [22, 37]],
    lava: [[30, 37, 1.1], [21, 39.4, 0.8], [29, 40, 0.6]],
  },
  Johto: {
    mainland: [[7, 3], [18, 1], [32, 2], [46, 1], [58, 4], [61, 12], [60, 22], [59, 31], [52, 34], [44, 34], [40, 39],
      [30, 40], [22, 36], [19, 30], [16, 27], [9, 25], [5, 20], [3, 10]],
    island: { x: 7.5, y: 35, rx: 6, ry: 3.8 }, // Cianwood
    towns: {
      'New Bark': [53, 28, 'below'], Cherrygrove: [39, 23, 'left'], Violet: [39, 16, 'right'], Azalea: [32, 36, 'below'],
      Goldenrod: [21, 25, 'left'], Ecruteak: [19, 11, 'above'], Cianwood: [7, 35, 'above'], Mahogany: [34, 11, 'right'],
      Blackthorn: [53, 12, 'above'],
    },
    roads: [
      [[53, 28], [39, 28]], [[39, 16], [39, 32], [37, 32], [37, 36], [27, 36], [27, 31], [21, 31], [21, 25], [19, 25], [19, 11]],
      [[19, 19], [11, 19]], [[19, 11], [34, 11]], [[26, 11], [26, 14]], [[34, 11], [34, 5]],
      [[34, 11], [41, 11], [41, 9], [53, 9], [53, 12], [55, 12], [55, 21]],
    ],
    sea: [[11, 27], [11, 32], [8, 32], [8, 35]],
    lava: [],
  },
};

// How each kind of country is painted: ground squares, things growing on it and a colour wash.
const REGIONS = {
  route: { ground: [1, 8, 9], wash: '#9ad64a', props: [{ rows: [[14, 15], [30, 31], [38, 39]], gap: 7 }, { rows: [[4]], gap: 4 }] },
  forest: { ground: [1], wash: '#23914f', props: [{ rows: [[14, 15], [30, 31], [38, 39]], gap: 2.3 }] },
  cave: { set: 'cave', ground: [641], wash: '#9a8fd8', props: [{ set: 'cave', rows: [[648, 649, 650], [656, 657, 658]], gap: 3.6 }] },
  cape: { ground: [1, 9], wash: '#42c6c0', props: [{ rows: [[5]], gap: 4 }, { rows: [[183]], gap: 5 }] },
  harbor: { ground: [220], wash: '#f0c23c', props: [{ rows: [[236]], gap: 4 }, { rows: [[5]], gap: 5 }] },
  tower: { ground: [1], wash: '#a266d8', props: [{ rows: [[236]], gap: 3.4 }, { rows: [[14, 15], [30, 31], [38, 39]], gap: 6 }] },
  volcano: { set: 'mt_ember', ground: [641], wash: '#e0562c', props: [{ set: 'mt_ember', rows: [[648, 649, 650], [656, 657, 658]], gap: 4 }] },
  plateau: { ground: [220], wash: '#e8904a', props: [{ rows: [[104, 105], [120, 121]], gap: 3.2 }, { rows: [[183]], gap: 5 }] },
  ice: { set: 'cave', ground: [641], wash: '#7fd6f2', props: [{ set: 'cave', rows: [[648, 649, 650], [656, 657, 658]], gap: 3.4 }] },
};

function inPolygon(x, y, points) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [ax, ay] = points[i];
    const [bx, by] = points[j];
    if ((ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
  }
  return inside;
}

const cached = new Map();

// Returns a region's map as a data URL. `areas` are its big zones with their `map` spot and `look`.
export function drawWorldMap(region, areas) {
  if (cached.has(region)) return cached.get(region);
  const { mainland: coast, island, towns, roads, sea, lava } = MAPS[region] ?? MAPS.Kanto;
  const onIsland = (x, y) => ((x - island.x) / island.rx) ** 2 + ((y - island.y) / island.ry) ** 2 <= 1;
  const isLand = (x, y) => onIsland(x, y) || inPolygon(x, y, coast);
  let seed = 97;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const canvas = document.createElement('canvas');
  canvas.width = MAP_WIDTH * SIZE;
  canvas.height = MAP_HEIGHT * SIZE;
  const ctx = canvas.getContext('2d');

  const islander = areas.find((a) => onIsland(...a.map));
  const mainland = areas.filter((a) => a !== islander);
  const owner = (x, y) => {
    if (onIsland(x, y) && islander) return islander;
    // A little wobble keeps the borders from being ruler straight.
    const wx = x + Math.sin(y * 0.9) * 0.9;
    const wy = y + Math.sin(x * 0.7) * 0.9;
    return mainland.reduce((best, a) => (Math.hypot(a.map[0] - wx, a.map[1] - wy) < Math.hypot(best.map[0] - wx, best.map[1] - wy) ? a : best));
  };

  // sea, then land square by square
  const land = new Map(); // "x,y" -> area
  for (let y = 0; y < MAP_HEIGHT; y++) {
    for (let x = 0; x < MAP_WIDTH; x++) {
      ctx.drawImage(square(299), x * SIZE, y * SIZE);
      if (!isLand(x + 0.5, y + 0.5)) continue;
      const area = owner(x + 0.5, y + 0.5);
      const country = REGIONS[area?.look] ?? REGIONS.route;
      land.set(`${x},${y}`, area);
      const ground = random() < 0.85 ? country.ground[0] : country.ground[Math.floor(random() * country.ground.length)];
      ctx.drawImage(square(ground, country.set), x * SIZE, y * SIZE);
    }
  }

  // a colour wash per region, as on an illustrated map
  ctx.save();
  ctx.globalCompositeOperation = 'color';
  ctx.globalAlpha = 0.55;
  for (const [key, area] of land) {
    const [x, y] = key.split(',').map(Number);
    ctx.fillStyle = (REGIONS[area.look] ?? REGIONS.route).wash;
    ctx.fillRect(x * SIZE, y * SIZE, SIZE, SIZE);
  }
  ctx.restore();

  // beaches and a dark coastline
  for (const [key] of land) {
    const [x, y] = key.split(',').map(Number);
    const edges = [[0, -1, 0, 0, 16, 3], [0, 1, 0, 13, 16, 3], [-1, 0, 0, 0, 3, 16], [1, 0, 13, 0, 3, 16]];
    for (const [dx, dy, ox, oy, w, h] of edges) {
      if (land.has(`${x + dx},${y + dy}`)) continue;
      ctx.fillStyle = '#f2dc9c';
      ctx.fillRect(x * SIZE + ox, y * SIZE + oy, w, h);
      ctx.fillStyle = '#5a3d22';
      ctx.fillRect(x * SIZE + (dx > 0 ? 15 : ox), y * SIZE + (dy > 0 ? 15 : oy), dx ? 1 : 16, dy ? 1 : 16);
      // the cliff under the southern shore gives the land some height
      if (dy === 1) {
        ctx.fillStyle = '#8a6238';
        ctx.fillRect(x * SIZE, (y + 1) * SIZE, SIZE, 6);
        ctx.fillStyle = '#4a321c';
        ctx.fillRect(x * SIZE, (y + 1) * SIZE + 6, SIZE, 2);
      }
    }
  }

  // routes between the towns: an edge, then the sandy way itself, square at the corners
  const trace = (points) => {
    ctx.beginPath();
    points.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x * SIZE, y * SIZE));
    ctx.stroke();
  };
  ctx.lineCap = 'square';
  ctx.lineJoin = 'miter';
  for (const [width, color] of [[16, '#8a6a3c'], [12, '#f6dfa0'], [4, '#fbecc0']]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    roads.forEach(trace);
  }
  // the sea route out to the island
  ctx.lineCap = 'butt';
  ctx.strokeStyle = '#ffffffc0';
  ctx.lineWidth = 6;
  ctx.setLineDash([8, 6]);
  trace(sea);
  ctx.setLineDash([]);

  // trees, rocks and posts, clear of roads, towns and the zone markers
  const nearRoad = (x, y) => roads.some((road) => road.slice(1).some(([bx, by], i) => {
    const [ax, ay] = road[i];
    const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
    return Math.hypot(x - ax - (bx - ax) * t, y - ay - (by - ay) * t) < 1.1;
  }));
  const busy = (x, y) => nearRoad(x, y) || areas.some((a) => Math.hypot(a.map[0] - x, a.map[1] - y) < 3.2)
    || Object.values(towns).some(([tx, ty, side]) => Math.hypot(tx - x, ty - y) < 1.8
      || (side === 'left' || side === 'right') && Math.abs(ty - y) < 1.2 && (side === 'left' ? tx - x : x - tx) > 0 && Math.abs(tx - x) < 8);
  const things = [];
  for (const area of areas) {
    const country = REGIONS[area.look] ?? REGIONS.route;
    country.props.forEach((prop, p) => {
      const art = cutOut(stamp(prop.rows, prop.set), [prop.set ? country.ground[0] : 1, ...(prop.set ? [] : [220])], prop.set);
      for (let y = 1; y < MAP_HEIGHT - 1; y += prop.gap) {
        for (let x = 1; x < MAP_WIDTH - 1; x += prop.gap) {
          const px = x + random() * prop.gap * 0.6 + p;
          const py = y + random() * prop.gap * 0.6;
          const w = art.width / SIZE;
          const h = art.height / SIZE;
          if (land.get(`${Math.floor(px)},${Math.floor(py)}`) !== area) continue;
          if (!isLand(px - w / 2, py) || !isLand(px + w / 2, py) || busy(px, py - h / 3)) continue;
          things.push({ art, x: px, y: py });
        }
      }
    });
  }
  things.sort((a, b) => a.y - b.y); // nearer things overlap farther ones
  for (const { art, x, y } of things) ctx.drawImage(art, Math.round(x * SIZE - art.width / 2), Math.round(y * SIZE - art.height * 0.85));

  // lava pools (Cinnabar)
  ctx.fillStyle = '#ff7a1a';
  for (const [x, y, r] of lava) {
    ctx.beginPath(); ctx.ellipse(x * SIZE, y * SIZE, r * SIZE, r * SIZE * 0.55, 0, 0, Math.PI * 2); ctx.fill();
  }

  // towns: a red block on the route, with the name beside it
  ctx.font = '700 15px "Segoe UI", sans-serif';
  ctx.lineWidth = 4;
  ctx.lineJoin = 'round';
  const SIDES = { above: ['center', 0, -13], below: ['center', 0, 23], left: ['right', -13, 5], right: ['left', 13, 5] };
  for (const [name, [x, y, side]] of Object.entries(towns)) {
    ctx.fillStyle = '#2a1c10';
    ctx.fillRect(x * SIZE - 9, y * SIZE - 9, 18, 18);
    ctx.fillStyle = '#fff6dc';
    ctx.fillRect(x * SIZE - 7, y * SIZE - 7, 14, 14);
    ctx.fillStyle = '#d8302f';
    ctx.fillRect(x * SIZE - 5, y * SIZE - 5, 10, 10);
    const [align, dx, dy] = SIDES[side];
    ctx.textAlign = align;
    ctx.strokeStyle = '#2a1c10';
    ctx.strokeText(name, x * SIZE + dx, y * SIZE + dy);
    ctx.fillStyle = '#fff6dc';
    ctx.fillText(name, x * SIZE + dx, y * SIZE + dy);
  }

  const url = canvas.toDataURL();
  cached.set(region, url);
  return url;
}

// ---- pictures for the markers and for a big zone's own map ------------------

const landmarks = new Map();
const areaMaps = new Map();

const newCanvas = (width, height) => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
};
const propArt = (region, prop) => cutOut(stamp(prop.rows, prop.set), [prop.set ? region.ground[0] : 1, ...(prop.set ? [] : [220])], prop.set);

// A small island of one kind of country, for a marker to stand on.
export function drawLandmark(look) {
  if (landmarks.has(look)) return landmarks.get(look);
  const region = REGIONS[look] ?? REGIONS.route;
  const canvas = newCanvas(96, 84);
  const ctx = canvas.getContext('2d');
  const oval = (y, rx, ry) => { ctx.beginPath(); ctx.ellipse(48, y, rx, ry, 0, 0, Math.PI * 2); };

  // the earth under the island, then its surface
  ctx.fillStyle = '#6a4526';
  oval(64, 46, 18);
  ctx.fill();
  ctx.save();
  oval(57, 46, 18);
  ctx.clip();
  for (let y = 32; y < 84; y += SIZE) {
    for (let x = 0; x < 96; x += SIZE) ctx.drawImage(square(region.ground[0], region.set), x, y);
  }
  ctx.globalCompositeOperation = 'color';
  ctx.globalAlpha = 0.6;
  ctx.fillStyle = region.wash;
  ctx.fillRect(0, 0, 96, 84);
  ctx.restore();

  // things growing round the back and sides, leaving the middle for the Pokemon
  const arts = region.props.map((prop) => propArt(region, prop));
  [[16, 56], [80, 56], [32, 48], [64, 48], [48, 45], [11, 68], [85, 68]].forEach(([x, y], i) => {
    const art = arts[i > 4 ? arts.length - 1 : i % arts.length];
    const scale = Math.min(1, 40 / art.height);
    const w = Math.round(art.width * scale);
    const h = Math.round(art.height * scale);
    ctx.drawImage(art, Math.round(x - w / 2), Math.round(y - h * 0.9), w, h);
  });

  const url = canvas.toDataURL();
  landmarks.set(look, url);
  return url;
}

// The country inside one big zone, seen faintly behind its level path. `path` lists the
// level spots in map squares; scenery keeps clear of them and of the way between them.
export function drawAreaMap(area, path, width, height) {
  const key = `${area.id}:${width}x${height}`;
  if (areaMaps.has(key)) return areaMaps.get(key);
  const region = REGIONS[area.look] ?? REGIONS.route;
  let seed = 11 + area.order * 53;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const canvas = newCanvas(width * SIZE, height * SIZE);
  const ctx = canvas.getContext('2d');

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const ground = random() < 0.85 ? region.ground[0] : region.ground[Math.floor(random() * region.ground.length)];
      ctx.drawImage(square(ground, region.set), x * SIZE, y * SIZE);
    }
  }
  ctx.save();
  ctx.globalCompositeOperation = 'color';
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = region.wash;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.restore();

  const nearPath = (x, y) => path.slice(1).some(([bx, by], i) => {
    const [ax, ay] = path[i];
    const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
    return Math.hypot(x - ax - (bx - ax) * t, y - ay - (by - ay) * t) < 2.4;
  }) || path.some(([px, py]) => Math.hypot(px - x, py - y) < 4);
  const things = [];
  region.props.forEach((prop, p) => {
    const art = propArt(region, prop);
    const gap = prop.gap * 1.15;
    for (let y = 1; y < height + 1; y += gap) {
      for (let x = 0; x < width; x += gap) {
        const px = x + random() * gap * 0.7 + p;
        const py = y + random() * gap * 0.7;
        if (!nearPath(px, py - 1)) things.push({ art, x: px, y: py });
      }
    }
  });
  things.sort((a, b) => a.y - b.y);
  for (const { art, x, y } of things) ctx.drawImage(art, Math.round(x * SIZE - art.width / 2), Math.round(y * SIZE - art.height * 0.85));

  // a pale haze, so the levels stand out as on a painted map
  ctx.fillStyle = 'rgb(255 247 220 / 0.38)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const url = canvas.toDataURL();
  areaMaps.set(key, url);
  return url;
}
