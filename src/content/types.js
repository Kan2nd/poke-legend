// The 18 Pokemon types: a colour for the HUD and how each attacks the others.

export const TYPE_COLORS = {
  normal: '#8a8a72', fire: '#d9642c', water: '#3f7fd6', electric: '#c9a200', grass: '#4f9a3a', ice: '#4ba8ad',
  fighting: '#b03a2e', poison: '#8a3d99', ground: '#a8823a', flying: '#7a86c9', psychic: '#d1487a', bug: '#7f9a1f',
  rock: '#9a8638', ghost: '#5d4a8a', dragon: '#6a45d6', dark: '#5a4a42', steel: '#7c8a9a', fairy: '#cf6fa8',
};

// CHART[attacking type] = which defending types take double, half or no damage.
const CHART = {
  normal: { half: ['rock', 'steel'], none: ['ghost'] },
  fire: { double: ['grass', 'ice', 'bug', 'steel'], half: ['fire', 'water', 'rock', 'dragon'] },
  water: { double: ['fire', 'ground', 'rock'], half: ['water', 'grass', 'dragon'] },
  electric: { double: ['water', 'flying'], half: ['electric', 'grass', 'dragon'], none: ['ground'] },
  grass: { double: ['water', 'ground', 'rock'], half: ['fire', 'grass', 'poison', 'flying', 'bug', 'dragon', 'steel'] },
  ice: { double: ['grass', 'ground', 'flying', 'dragon'], half: ['fire', 'water', 'ice', 'steel'] },
  fighting: { double: ['normal', 'ice', 'rock', 'dark', 'steel'], half: ['poison', 'flying', 'psychic', 'bug', 'fairy'], none: ['ghost'] },
  poison: { double: ['grass', 'fairy'], half: ['poison', 'ground', 'rock', 'ghost'], none: ['steel'] },
  ground: { double: ['fire', 'electric', 'poison', 'rock', 'steel'], half: ['grass', 'bug'], none: ['flying'] },
  flying: { double: ['grass', 'fighting', 'bug'], half: ['electric', 'rock', 'steel'] },
  psychic: { double: ['fighting', 'poison'], half: ['psychic', 'steel'], none: ['dark'] },
  bug: { double: ['grass', 'psychic', 'dark'], half: ['fire', 'fighting', 'poison', 'flying', 'ghost', 'steel', 'fairy'] },
  rock: { double: ['fire', 'ice', 'flying', 'bug'], half: ['fighting', 'ground', 'steel'] },
  ghost: { double: ['psychic', 'ghost'], half: ['dark'], none: ['normal'] },
  dragon: { double: ['dragon'], half: ['steel'], none: ['fairy'] },
  dark: { double: ['psychic', 'ghost'], half: ['fighting', 'dark', 'fairy'] },
  steel: { double: ['ice', 'rock', 'fairy'], half: ['fire', 'water', 'electric', 'steel'] },
  fairy: { double: ['fighting', 'dragon', 'dark'], half: ['fire', 'poison', 'steel'] },
};

export function effectiveness(attackType, defenderTypes) {
  const row = CHART[attackType] ?? {};
  return defenderTypes.reduce((total, t) => {
    if (row.none?.includes(t)) return 0;
    if (row.double?.includes(t)) return total * 2;
    if (row.half?.includes(t)) return total * 0.5;
    return total;
  }, 1);
}

// The words shown for a damage multiplier, or null for an ordinary hit.
export function verdict(multiplier) {
  if (multiplier === 0) return { kind: 'immune', text: 'No effect' };
  if (multiplier > 1) return { kind: 'super', text: multiplier >= 4 ? 'Super effective! ×4' : 'Super effective!' };
  if (multiplier < 1) return { kind: 'weak', text: multiplier <= 0.25 ? 'Not very effective ×¼' : 'Not very effective' };
  return null;
}
