// Map tiles from FireRed (pret/pokefirered, data/tilesets). "npm run assets" downloads them.
// A "metatile" is one 16x16 square of the map, numbered as the game numbers them:
// 0-639 come from the general outdoor set, 640 and up from the area's own set.
export const TILESETS = {
  general: 'primary/general',
  viridian_forest: 'secondary/viridian_forest',
  cave: 'secondary/cave',
  mt_ember: 'secondary/mt_ember',
};
export const TILE_FILES = ['tiles.png', 'metatiles.bin', ...Array.from({ length: 16 }, (_, i) => `palettes/${String(i).padStart(2, '0')}.pal`)];
