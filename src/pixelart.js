// Scenery this game draws itself, in the flat colours and dark outline of the map tiles.
// Each picture is a grid of 16-pixel squares (sizes are in content/decor.js).
const rect = (ctx, color, x, y, w, h) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
// A filled shape with straight sides, kept on whole pixels row by row.
const wedge = (ctx, color, top, bottom, topWidth, bottomWidth, middle) => {
  for (let y = top; y < bottom; y++) {
    const w = Math.round(topWidth + ((bottomWidth - topWidth) * (y - top)) / Math.max(1, bottom - top - 1));
    rect(ctx, color, Math.round(middle - w / 2), y, w, 1);
  }
};
const windows = (ctx, color, xs, y, w, h) => xs.forEach((x) => { rect(ctx, '#2a3050', x - 1, y - 1, w + 2, h + 2); rect(ctx, color, x, y, w, h); });

const PICTURES = {
  // tall grass for the village theme, in its greens
  villageGrass(ctx) {
    for (const [x, h, tone] of [[1, 8, 0], [4, 11, 1], [7, 9, 0], [10, 12, 1], [13, 8, 0], [3, 6, 1], [8, 6, 1], [12, 6, 0]]) {
      const [blade, light] = tone ? ['#5cb450', '#a4dc6c'] : ['#48984c', '#7cc85c'];
      rect(ctx, blade, x - 1, 16 - h + 3, 3, h - 3);
      rect(ctx, blade, x, 16 - h, 1, 3);
      rect(ctx, light, x, 16 - h + 1, 1, h - 5);
    }
    rect(ctx, '#3c7848', 1, 14, 14, 2);
  },
  // a rounded hump of rock with a dark way in
  cavemouth(ctx) {
    for (let y = 2; y < 31; y++) {
      const w = Math.round(46 * Math.sqrt(1 - ((31 - y) / 31) ** 2));
      rect(ctx, '#8c7a70', 24 - w / 2, y, w, 1);
    }
    for (const [x, y, w, h] of [[10, 10, 9, 4], [20, 4, 8, 3], [5, 20, 7, 4], [33, 14, 8, 4]]) { rect(ctx, '#ac9a8c', x, y, w, h - 2); rect(ctx, '#6a5a56', x + 1, y + h - 2, w, 2); }
    // the way in, under an arch of darker stone
    for (let y = 11; y < 31; y++) {
      const w = y < 21 ? Math.round(22 * Math.sqrt(1 - ((21 - y) / 11) ** 2)) : 22;
      rect(ctx, '#53423f', 24 - w / 2, y, w, 1);
      if (y > 13) rect(ctx, '#1a1018', 24 - w / 2 + 3, y, Math.max(0, w - 6), 1);
    }
  },
  grave(ctx) {
    rect(ctx, '#5a5470', 2, 13, 12, 2);
    rect(ctx, '#a8a4bc', 4, 4, 8, 10);
    rect(ctx, '#a8a4bc', 5, 2, 6, 2);
    rect(ctx, '#cfccdc', 5, 3, 2, 10);
    rect(ctx, '#6c6888', 7, 6, 3, 1);
    rect(ctx, '#6c6888', 8, 5, 1, 5);
  },
  crate(ctx) {
    rect(ctx, '#b8763a', 1, 3, 14, 12);
    rect(ctx, '#dca05a', 2, 4, 12, 3);
    rect(ctx, '#8a5226', 1, 8, 14, 1);
    for (let i = 0; i < 6; i++) rect(ctx, '#8a5226', 3 + i * 2, 13 - i, 2, 1);
    rect(ctx, '#6a3c18', 1, 3, 2, 12);
    rect(ctx, '#6a3c18', 13, 3, 2, 12);
  },
  pillar(ctx) {
    rect(ctx, '#3a2c34', 3, 27, 10, 4);
    rect(ctx, '#6a4c40', 4, 6, 8, 21);
    rect(ctx, '#8c6a52', 5, 6, 2, 21);
    rect(ctx, '#241820', 10, 6, 2, 21);
    // snapped off and charred at the top
    rect(ctx, '#241820', 4, 4, 3, 3);
    rect(ctx, '#241820', 9, 2, 3, 6);
    rect(ctx, '#e07838', 6, 12, 1, 2);
    rect(ctx, '#e07838', 8, 20, 2, 1);
  },
  crystal(ctx) {
    rect(ctx, '#5c5080', 2, 28, 12, 3);
    wedge(ctx, '#7ad8f0', 6, 13, 1, 7, 8);
    rect(ctx, '#7ad8f0', 5, 13, 7, 15);
    rect(ctx, '#c8f8ff', 6, 11, 2, 15);
    rect(ctx, '#3a98c8', 10, 13, 2, 15);
    wedge(ctx, '#a890f0', 17, 22, 1, 4, 3);
    rect(ctx, '#a890f0', 1, 22, 4, 7);
    wedge(ctx, '#a890f0', 19, 23, 1, 4, 13);
    rect(ctx, '#7860c0', 11, 23, 4, 6);
  },
  icicle(ctx) {
    rect(ctx, '#88b8d8', 2, 28, 12, 3);
    wedge(ctx, '#d8f4ff', 3, 29, 2, 11, 8);
    wedge(ctx, '#90c8e8', 8, 29, 1, 4, 10);
    rect(ctx, '#ffffff', 6, 12, 2, 12);
    wedge(ctx, '#d8f4ff', 18, 29, 1, 5, 3);
  },
  statue(ctx) {
    rect(ctx, '#6c6c84', 2, 22, 12, 9);
    rect(ctx, '#9c9cb4', 3, 22, 10, 2);
    rect(ctx, '#e8c840', 6, 26, 4, 2);
    // a bird of stone, wings folded
    rect(ctx, '#a8a8c0', 5, 10, 7, 12);
    rect(ctx, '#c8c8dc', 6, 11, 2, 9);
    rect(ctx, '#a8a8c0', 6, 4, 5, 6);
    rect(ctx, '#e8c840', 11, 6, 3, 2);
    rect(ctx, '#30304c', 9, 5, 1, 1);
    wedge(ctx, '#8c8ca8', 12, 21, 1, 4, 3);
    rect(ctx, '#8c8ca8', 12, 13, 2, 8);
  },
  lamp(ctx) {
    rect(ctx, '#30344c', 5, 29, 6, 2);
    rect(ctx, '#505878', 7, 9, 2, 20);
    rect(ctx, '#30344c', 4, 3, 8, 7);
    rect(ctx, '#ffe878', 5, 4, 6, 5);
    rect(ctx, '#ffffff', 6, 5, 2, 2);
    rect(ctx, '#30344c', 3, 2, 10, 1);
  },
  lighthouse(ctx) {
    // rock, tower in red and white bands, lantern and cap
    wedge(ctx, '#8a7864', 86, 95, 30, 44, 24);
    wedge(ctx, '#f4f0e8', 26, 88, 18, 28, 24);
    for (const y of [36, 56, 76]) wedge(ctx, '#d84838', y, y + 9, 20 + (y - 26) / 7, 22 + (y - 26) / 7, 24);
    windows(ctx, '#78c8f0', [22], 48, 4, 5);
    windows(ctx, '#78c8f0', [22], 68, 4, 5);
    windows(ctx, '#8a5a30', [20], 80, 8, 8);
    rect(ctx, '#404860', 11, 23, 26, 3);
    rect(ctx, '#404860', 15, 12, 18, 11);
    rect(ctx, '#ffe878', 17, 13, 14, 9);
    rect(ctx, '#404860', 23, 13, 2, 9);
    wedge(ctx, '#d84838', 3, 12, 4, 24, 24);
    rect(ctx, '#404860', 23, 0, 2, 3);
  },
  ship(ctx) {
    // hull, deck house, portholes and two funnels
    wedge(ctx, '#34406c', 38, 60, 144, 112, 72);
    rect(ctx, '#d84838', 8, 48, 128, 4);
    rect(ctx, '#f4f0e8', 0, 36, 144, 3);
    rect(ctx, '#f4f0e8', 24, 22, 96, 15);
    rect(ctx, '#c8ccd8', 24, 34, 96, 3);
    windows(ctx, '#78c8f0', [30, 42, 54, 66, 78, 90, 102], 26, 8, 6);
    for (let x = 22; x < 126; x += 14) { rect(ctx, '#c8d0f0', x, 42, 4, 4); }
    rect(ctx, '#f4f0e8', 44, 14, 56, 8);
    windows(ctx, '#78c8f0', [50, 62, 74, 86], 16, 7, 4);
    for (const x of [56, 80]) { rect(ctx, '#d84838', x, 2, 11, 12); rect(ctx, '#202840', x, 2, 11, 3); }
  },
  tower(ctx) {
    // Pokemon Tower as a pagoda: a stone plinth, three storeys of timber and plaster with lantern-lit
    // lattice windows, tiled roofs with upturned eaves and red lanterns, and a gold finial.
    // Light comes from the top left: walls are lit on the left half, roofs on their top edge.
    const C = 40;
    rect(ctx, '#5e566c', 6, 90, 68, 6); rect(ctx, '#7a7288', 6, 90, 68, 1); rect(ctx, '#48425a', 6, 95, 68, 1);
    rect(ctx, '#6c6478', 11, 86, 58, 4); rect(ctx, '#8c84a0', 11, 86, 58, 1);
    for (let x = 14; x < 68; x += 9) rect(ctx, '#544c62', x, 91, 1, 4);
    const storey = (top, h, w) => {
      const x0 = Math.round(C - w / 2);
      rect(ctx, '#dccbb0', x0, top, w, h);
      rect(ctx, '#bba88c', C + 1, top, Math.round(w / 2) - 1, h); // the shaded half
      for (const px of [x0, Math.round(x0 + w / 3), Math.round(x0 + (2 * w) / 3) - 1, x0 + w - 2]) rect(ctx, '#5a3a2a', px, top, 2, h);
      rect(ctx, '#5a3a2a', x0, top + h - 3, w, 3);
      rect(ctx, '#7c543a', x0, top + h - 3, w, 1);
      const wh = h - 9;
      for (const wx of [Math.round(C - w / 4) - 4, Math.round(C + w / 4) - 4]) {
        rect(ctx, '#2a1e3a', wx - 1, top + 3, 10, wh + 2);
        rect(ctx, '#ffd88a', wx, top + 4, 8, wh);
        rect(ctx, '#ffae58', wx, top + 4 + Math.ceil(wh / 2), 8, Math.floor(wh / 2));
        for (let lx = wx + 2; lx < wx + 8; lx += 3) rect(ctx, '#6a4430', lx, top + 4, 1, wh);
        rect(ctx, '#6a4430', wx, top + 4 + Math.floor(wh / 2) - 1, 8, 1);
      }
    };
    const roof = (y, w) => {
      const half = Math.round(w / 2) + 6;
      for (let i = 0; i < 7; i++) rect(ctx, i % 2 ? '#5a3a86' : '#68489a', C - half + 6 - i, y + i, 2 * (half - 6 + i), 1);
      for (let x = C - half + 3; x < C + half - 3; x += 3) rect(ctx, '#4a2c70', x, y + 1, 1, 5);
      rect(ctx, '#9a7ac8', C - half - 1, y + 6, 2 * half + 2, 1); // the eave's lit lip
      rect(ctx, '#2e1a48', C - half + 1, y + 7, 2 * half - 2, 2); // its dark underside
      rect(ctx, '#9a7ac8', C - half - 4, y + 4, 3, 2); rect(ctx, '#9a7ac8', C + half + 1, y + 4, 3, 2); // curled ends
      rect(ctx, '#d84848', C - half + 3, y + 9, 2, 3); rect(ctx, '#d84848', C + half - 5, y + 9, 2, 3); // lanterns
      rect(ctx, '#ffd070', C - half + 3, y + 10, 2, 1); rect(ctx, '#ffd070', C + half - 5, y + 10, 2, 1);
    };
    storey(66, 20, 56);
    storey(46, 15, 44);
    storey(28, 13, 34);
    // the top roof comes to a point
    for (let i = 0; i < 12; i++) rect(ctx, i % 2 ? '#5a3a86' : '#68489a', C - 3 - i * 2, 14 + i, 6 + i * 4, 1);
    for (let i = 2; i < 12; i += 3) rect(ctx, '#4a2c70', C - 3 - i * 2 + 1, 14 + i, 4 + i * 4 - 2, 1);
    rect(ctx, '#9a7ac8', C - 27, 26, 54, 1); rect(ctx, '#2e1a48', C - 25, 27, 50, 2);
    rect(ctx, '#9a7ac8', C - 30, 24, 3, 2); rect(ctx, '#9a7ac8', C + 27, 24, 3, 2);
    roof(39, 36);
    roof(59, 46);
    // the finial: a pole through gold rings, a jewel on top
    rect(ctx, '#c8a030', 39, 3, 2, 12);
    for (const [y, w] of [[11, 8], [8, 6], [5, 4]]) { rect(ctx, '#e8c840', 40 - w / 2, y, w, 2); rect(ctx, '#ffe890', 40 - w / 2, y, 1, 1); }
    rect(ctx, '#ffe878', 38, 0, 4, 3);
  },
  shrine(ctx) {
    rect(ctx, '#7c7c70', 6, 42, 36, 5);
    rect(ctx, '#b87840', 12, 22, 24, 20);
    rect(ctx, '#8a5226', 12, 22, 3, 20);
    rect(ctx, '#8a5226', 33, 22, 3, 20);
    rect(ctx, '#3a2410', 19, 28, 10, 14);
    rect(ctx, '#e8c840', 23, 32, 2, 3);
    wedge(ctx, '#3c8c50', 8, 22, 18, 46, 24);
    rect(ctx, '#246038', 1, 21, 46, 2);
    rect(ctx, '#246038', 16, 7, 16, 2);
  },
};

// Draws a dark line round everything painted, as the map tiles have.
function outline(canvas, color = [36, 28, 48, 255]) {
  const ctx = canvas.getContext('2d');
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const { width, height, data } = image;
  const solid = (x, y) => x >= 0 && y >= 0 && x < width && y < height && data[(y * width + x) * 4 + 3] > 0;
  const edge = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!solid(x, y) && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) edge.push((y * width + x) * 4);
    }
  }
  for (const i of edge) data.set(color, i);
  ctx.putImageData(image, 0, 0);
}

export function drawPicture(name, [w, h]) {
  const canvas = document.createElement('canvas');
  canvas.width = w * 16;
  canvas.height = h * 16;
  PICTURES[name](canvas.getContext('2d'));
  outline(canvas);
  return canvas;
}
