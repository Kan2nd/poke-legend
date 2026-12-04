// Things that stand in or behind a battlefield. Most are cut from FireRed's own map squares
// (rows); the rest are drawn by this game (art, see pixelart.js) on a grid of size [w, h] squares.
import { sheetBlock, sheetSquare } from './tilesets.js';

const block = (first, w, h) => Array.from({ length: h }, (_, r) => Array.from({ length: w }, (_, c) => first + r * 8 + c));

export const DECOR = {
  // Buildings, each copied square for square from where it stands in a FireRed town map, so none
  // is put together by guesswork. set: the town's own tiles, for the squares from 640 up.
  // over: rows where the town's ground shows past the building; only what stands on it is kept.
  // Pewter City
  center: { rows: [[379, 380, 381, 382, 383], [72, 73, 74, 75, 391], [80, 81, 82, 83, 399], [88, 89, 90, 91, 407], [96, 97, 98, 390, 415]] },
  mart: { rows: [[40, 41, 42, 43], [48, 49, 50, 51], [56, 57, 58, 59], [64, 65, 98, 99]] },
  gym: { rows: [[313, 314, 314, 314, 314, 314, 315], [321, 322, 322, 322, 322, 322, 323], [329, 330, 330, 330, 330, 330, 331], [336, 337, 338, 339, 340, 341, 342], [344, 345, 346, 347, 348, 349, 350]] },
  slateHouse: { set: 'pewter_city', rows: [[679, 694, 694, 694, 647], [687, 702, 702, 702, 655], [695, 710, 688, 689, 663], [703, 718, 696, 697, 671]] },
  // Pallet Town
  house: { set: 'pallet_town', over: [0], rows: [[641, 642, 642, 642, 643], [649, 650, 650, 650, 651], [657, 659, 658, 658, 660], [664, 665, 666, 667, 668], [672, 675, 674, 673, 676]] },
  lab: { set: 'pallet_town', over: [0], rows: [[680, 681, 681, 681, 681, 701, 693], [688, 689, 689, 689, 689, 691, 692], [696, 697, 697, 697, 697, 699, 700], [704, 705, 720, 706, 707, 708, 709], [712, 713, 728, 684, 715, 716, 717]] },
  // Viridian City, Lavender Town, Vermilion City
  greenHouse: { set: 'viridian_city', over: [0], rows: [[680, 681, 682, 683, 684], [648, 649, 650, 651, 652], [656, 657, 658, 659, 660], [669, 665, 677, 678, 679]] },
  purpleHouse: { set: 'lavender_town', rows: [[648, 649, 650, 651, 652], [656, 657, 657, 657, 660], [664, 665, 666, 667, 668], [672, 673, 674, 675, 676]] },
  yellowHouse: { set: 'vermilion_city', over: [0], rows: [[672, 673, 673, 674], [680, 681, 681, 682], [688, 689, 675, 676], [696, 697, 683, 684]] },
  longHouse: { set: 'vermilion_city', over: [0], rows: [[672, 673, 673, 673, 674], [680, 681, 681, 681, 682], [677, 678, 689, 675, 676], [685, 686, 697, 683, 684]] },
  fanClub: { set: 'vermilion_city', over: [4], rows: [[712, 713, 713, 713, 714], [720, 721, 721, 721, 722], [728, 729, 730, 731, 715], [736, 670, 738, 739, 723], [479, 16, 752, 762, 757]] },
  // Serene Village houses and things (LimeZu), for the village theme only
  vCottage: { set: 'serene', rows: sheetBlock(0, 37, 3, 4) },
  vGable: { set: 'serene', rows: sheetBlock(6, 29, 4, 4) },
  vWide: { set: 'serene', rows: sheetBlock(0, 25, 5, 4) },
  vHall: { set: 'serene', rows: sheetBlock(10, 21, 5, 4) },
  vChimney: { set: 'serene', rows: sheetBlock(10, 41, 3, 4) },
  vFence: { set: 'serene', rows: [Array(3).fill(sheetSquare(5, 17))] }, // the straight piece, three times
  vSign: { set: 'serene', rows: sheetBlock(8, 13, 1, 1) },
  vMailbox: { set: 'serene', rows: sheetBlock(7, 16, 1, 1) },
  vPlanter: { set: 'serene', rows: sheetBlock(4, 19, 2, 1) },
  vBush: { set: 'serene', rows: sheetBlock(7, 12, 1, 1) },
  // Slateport City (Emerald), for the harbours
  portHouse: { set: 'em_slateport', rows: [[704, 705, 705, 706], [712, 713, 713, 714], [720, 724, 721, 722], [32, 732, 19, 34]] },
  portLong: { set: 'em_slateport', rows: [[704, 705, 705, 705, 705, 706], [712, 713, 713, 713, 713, 714], [720, 721, 715, 721, 715, 722], [32, 19, 20, 19, 20, 34]] },
  portCenter: { set: 'em_slateport', rows: [[72, 73, 74, 75], [80, 81, 82, 83], [88, 89, 90, 91], [96, 97, 98, 99]] },
  portMart: { set: 'em_slateport', rows: [[40, 41, 41, 43], [48, 49, 50, 51], [56, 57, 58, 59], [96, 65, 66, 67]] },
  portShop: { set: 'em_slateport', rows: [[608, 609, 609, 609, 610], [576, 577, 577, 577, 578], [584, 585, 585, 585, 586], [592, 593, 594, 595, 596], [600, 601, 602, 603, 604]] },
  portStall: { set: 'em_slateport', rows: [[549, 525, 527, 519], [557, 760, 762, 567], [619, 645, 645, 575]] },
  sailboat: { set: 'em_slateport', rows: [[824, 825, 826], [832, 833, 834]], drop: [368], afloat: true },
  bollard: { set: 'em_slateport', rows: [[813]] },
  portCrates: { set: 'em_slateport', rows: [[814], [822]] },
  portCrate: { set: 'em_slateport', rows: [[831]] },
  portJar: { set: 'em_slateport', rows: [[524]] },
  portFruit: { set: 'em_slateport', rows: [[555]] },
  portGreens: { set: 'em_slateport', rows: [[539]] },
  fence: { rows: [[237, 237, 237]] },
  posts: { rows: [[233, 233]] },
  sign: { rows: [[3]] },
  bush: { rows: [[5]] },
  cavemouth: { art: 'cavemouth', size: [3, 2] },

  grave: { art: 'grave', size: [1, 1] },
  crate: { art: 'crate', size: [1, 1] },
  pillar: { art: 'pillar', size: [1, 2] },
  crystal: { art: 'crystal', size: [1, 2] },
  icicle: { art: 'icicle', size: [1, 2] },
  statue: { art: 'statue', size: [1, 2] },
  lamp: { art: 'lamp', size: [1, 2] },
  lighthouse: { art: 'lighthouse', size: [3, 6] },
  ship: { art: 'ship', size: [9, 4], afloat: true }, // water is dug under it
  tower: { art: 'tower', size: [5, 6] },
  shrine: { art: 'shrine', size: [3, 3] },
};

// The floor-plan squares a thing covers, in the shape terrain.js measures.
export const shapeOf = (name) => {
  const { rows, size } = DECOR[name];
  return rows ?? Array.from({ length: size[1] }, () => Array(size[0]).fill(0));
};
