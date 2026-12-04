// Map tiles from FireRed (pret/pokefirered, data/tilesets). "npm run assets" downloads them.
// A "metatile" is one 16x16 square of the map, numbered as the game numbers them:
// 0-639 come from the general outdoor set, 640 and up from the area's own set.
export const TILESETS = {
  general: 'primary/general',
  viridian_forest: 'secondary/viridian_forest',
  cave: 'secondary/cave',
  mt_ember: 'secondary/mt_ember',
  // the towns the buildings are copied from (see decor.js)
  pallet_town: 'secondary/pallet_town',
  viridian_city: 'secondary/viridian_city',
  pewter_city: 'secondary/pewter_city',
  lavender_town: 'secondary/lavender_town',
  vermilion_city: 'secondary/vermilion_city',
  // from Emerald (pret/pokeemerald), for the harbours; names starting "em_"
  em_general: 'primary/general',
  em_slateport: 'secondary/slateport',
};
// The two games number their squares differently: where an area's own set begins, which set
// holds the numbers below that, and how many of the colour palettes belong to it.
export const familyOf = (set) => (set.startsWith('em_')
  ? { game: 'pokeemerald', primary: 'em_general', split: 512, primaryPalettes: 6 }
  : { game: 'pokefirered', primary: 'general', split: 640, primaryPalettes: 7 });
// Other art that comes as one picture of 16x16 squares, numbered row by row from the top left.
// Serene Village by LimeZu (CC BY 4.0, https://limezu.itch.io/serenevillagerevamped). It cannot be
// downloaded by "npm run assets"; the picture is kept in public/art.
export const SHEETS = { serene: { file: '/art/serene/Serene_Village_16x16.png', columns: 19 } };
export const sheetSquare = (column, row) => row * SHEETS.serene.columns + column;
export const sheetBlock = (column, row, w, h) => Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => sheetSquare(column + x, row + y)));

export const TILE_FILES = ['tiles.png', 'metatiles.bin', ...Array.from({ length: 16 }, (_, i) => `palettes/${String(i).padStart(2, '0')}.pal`)];
