// EXP Candy, and the Candy Dens: short battles that can be repeated for it.

export const CANDIES = {
  s: { name: 'EXP Candy S', short: 'S', xp: 60, color: '#4fb4f0' },
  m: { name: 'EXP Candy M', short: 'M', xp: 200, color: '#4cc46a' },
  l: { name: 'EXP Candy L', short: 'L', xp: 600, color: '#f09a2a' },
  xl: { name: 'EXP Candy XL', short: 'XL', xp: 1800, color: '#e8567e' },
};

const big = (unit) => ({ unit, role: 'big' });
const mini = (unit) => ({ unit, role: 'mini' });

// areaId: whose scenery and pools it borrows. tier: how strong its Pokemon are (as for levels).
// opens: how many different levels you must have cleared. drop: candy for winning.
const DENS_LIST = [
  {
    id: 'den-s', name: 'Sprout Den', areaId: 'route1', tier: 1, opens: 1, level: 5, drop: { s: 5 },
    waves: [['caterpie', 'weedle'], ['rattata', 'sentret', 'pidgey'], [big('chansey'), 'happiny']],
  },
  {
    id: 'den-m', name: 'River Den', areaId: 'lake-of-rage', tier: 3, opens: 8, level: 20, drop: { s: 4, m: 3 },
    waves: [['marill', 'sentret'], ['goldeen', 'poliwag', 'hoppip'], [big('chansey'), 'psyduck', 'marill']],
  },
  {
    id: 'den-l', name: 'Ember Den', areaId: 'cinnabar-volcano', tier: 7, opens: 32, level: 40, drop: { m: 4, l: 3 },
    waves: [['magmar', 'vulpix', 'ponyta'], [big('chansey'), 'slugma', 'geodude'], [mini('blissey'), 'growlithe']],
  },
  {
    id: 'den-xl', name: 'Summit Den', areaId: 'mt-silver', tier: 13, opens: 64, level: 65, drop: { l: 4, xl: 2 },
    waves: [['golbat', 'graveler', 'sneasel'], [big('blissey'), 'golduck', 'quagsire'], [mini('blissey'), big('snorlax')]],
  },
];

// A den as a level the battle can play: one place, three waves. look: the scenery of its area.
export function denLevels(areas) {
  return DENS_LIST.map((den) => {
    const area = areas.find((a) => a.id === den.areaId);
    return {
      ...den,
      den: true,
      areaName: 'Candy Dens',
      region: area.region,
      look: area.levels[0].look,
      number: 'Den',
      step: 0,
      last: false,
      zones: [{ name: 'Den', waves: den.waves, enemies: den.waves.flat() }],
    };
  });
}
