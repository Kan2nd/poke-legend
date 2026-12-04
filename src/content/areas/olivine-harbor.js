// A big zone: its levels are played in order, and each level is four places to travel through.
// Each place sends its enemies in waves (see WAVES in battle.js): a wave is a list of Pokemon,
// 'pidgey' for a small one, { unit: 'pidgeotto', role: 'big' }, { unit: 'tauros', role: 'mini' }
// or { unit: 'pidgeot', boss: true }. Names are files in units/ or machine Pokemon in enemies.js.
export default {
  order: 13,
  name: 'Olivine Harbor',
  region: 'Johto',
  info: 'A port town under the beam of its lighthouse.',
  map: [11, 19], // spot on the Johto map
  look: 'harbor', // scenery, from themes.js
  levels: [
    { name: 'Harbor Walk', zones: [
      { waves: [
        ['chinchou', 'remoraid'],
        ['krabby', 'mareep', 'remoraid'],
      ] },
      { waves: [
        ['magnemite', 'tentacool'],
        ['elekid', 'qwilfish', 'tentacool'],
      ] },
      { waves: [
        ['krabby', 'mareep'],
        ['corsola', 'voltorb', 'mareep'],
      ] },
      { waves: [
        ['elekid', 'qwilfish'],
        ['chinchou', 'remoraid', 'qwilfish'],
      ] },
    ] },
    { name: 'Fishing Dock', zones: [
      { waves: [
        ['voltorb', 'corsola'],
        [{ unit: 'lanturn', role: 'big' }, 'magnemite', 'tentacool'],
      ] },
      { waves: [
        ['remoraid', 'chinchou'],
        [{ unit: 'octillery', role: 'big' }, 'krabby', 'mareep'],
      ] },
      { waves: [
        ['tentacool', 'magnemite'],
        [{ unit: 'kingler', role: 'big' }, 'elekid', 'qwilfish'],
      ] },
      { waves: [
        ['mareep', 'krabby'],
        [{ unit: 'flaaffy', role: 'big' }, { unit: 'magneton', role: 'big' }, 'voltorb'],
      ] },
    ] },
    { name: 'Cargo Hold', zones: [
      { waves: [
        ['elekid', 'qwilfish'],
        [{ unit: 'kingler', role: 'big' }, 'remoraid', 'chinchou'],
      ] },
      { waves: [
        ['corsola', 'voltorb'],
        ['magnemite', 'tentacool'],
        [{ unit: 'tentacruel', role: 'big' }, 'qwilfish', 'elekid'],
      ] },
      { waves: [
        ['chinchou', 'remoraid'],
        ['krabby', 'mareep'],
        [{ unit: 'electabuzz', role: 'big' }, 'voltorb', 'corsola'],
      ] },
      { waves: [
        ['magnemite', 'tentacool'],
        ['elekid', 'qwilfish'],
        [{ unit: 'magneton', role: 'big' }, { unit: 'octillery', role: 'big' }, 'chinchou'],
      ] },
    ] },
    { name: 'Lighthouse Foot', zones: [
      { waves: [
        ['mareep', 'krabby', 'chinchou'],
        [{ unit: 'tentacruel', role: 'big' }, 'corsola', 'voltorb', 'mareep'],
      ] },
      { waves: [
        ['qwilfish', 'elekid', 'magnemite'],
        [{ unit: 'electabuzz', role: 'big' }, 'chinchou', 'remoraid'],
        [{ unit: 'magneton', role: 'big' }, 'krabby', 'mareep', 'remoraid'],
      ] },
      { waves: [
        ['voltorb', 'corsola', 'krabby'],
        [{ unit: 'magneton', role: 'big' }, 'magnemite', 'tentacool'],
        [{ unit: 'seadra', role: 'big' }, 'elekid', 'qwilfish', 'tentacool'],
      ] },
      { waves: [
        ['remoraid', 'chinchou', 'elekid'],
        [{ unit: 'seadra', role: 'big' }, 'krabby', 'mareep'],
        [{ unit: 'mantine', role: 'mini' }, { unit: 'lanturn', role: 'big' }, { unit: 'flaaffy', role: 'big' }, 'voltorb'],
      ] },
    ] },
    { name: 'Spiral Stairs', zones: [
      { waves: [
        ['magnemite', 'tentacool', 'voltorb'],
        [{ unit: 'magneton', role: 'big' }, { unit: 'octillery', role: 'big' }, 'elekid', 'qwilfish'],
      ] },
      { waves: [
        ['krabby', 'mareep', 'remoraid'],
        [{ unit: 'seadra', role: 'big' }, 'voltorb', 'corsola'],
        [{ unit: 'lanturn', role: 'big' }, { unit: 'flaaffy', role: 'big' }, 'magnemite', 'tentacool'],
      ] },
      { waves: [
        ['elekid', 'qwilfish', 'tentacool'],
        [{ unit: 'lanturn', role: 'big' }, 'remoraid', 'chinchou'],
        [{ unit: 'octillery', role: 'big' }, { unit: 'tentacruel', role: 'big' }, 'krabby', 'mareep'],
      ] },
      { waves: [
        ['corsola', 'voltorb', 'mareep'],
        [{ unit: 'octillery', role: 'big' }, 'tentacool', 'magnemite'],
        [{ unit: 'kingler', role: 'big' }, { unit: 'electabuzz', role: 'big' }, { unit: 'lanturn', role: 'big' }, 'qwilfish'],
      ] },
    ] },
    { name: 'Breakwater', zones: [
      { waves: [
        ['remoraid', 'chinchou', 'elekid'],
        [{ unit: 'lanturn', role: 'big' }, { unit: 'flaaffy', role: 'big' }, 'mareep', 'krabby'],
      ] },
      { waves: [
        ['tentacool', 'magnemite', 'corsola'],
        [{ unit: 'octillery', role: 'big' }, 'elekid', 'qwilfish'],
        [{ unit: 'kingler', role: 'big' }, { unit: 'electabuzz', role: 'big' }, 'remoraid', 'chinchou'],
      ] },
      { waves: [
        ['mareep', 'krabby', 'chinchou'],
        [{ unit: 'kingler', role: 'big' }, 'corsola', 'voltorb'],
        [{ unit: 'kingdra', role: 'mini' }, { unit: 'flaaffy', role: 'big' }, { unit: 'magneton', role: 'big' }, 'tentacool'],
      ] },
      { waves: [
        ['qwilfish', 'elekid', 'magnemite'],
        [{ unit: 'flaaffy', role: 'big' }, 'chinchou', 'remoraid'],
        [{ unit: 'feraligatr', role: 'mini' }, { unit: 'tentacruel', role: 'big' }, { unit: 'seadra', role: 'big' }, 'mareep'],
      ] },
    ] },
    { name: 'Ferry Deck', zones: [
      { waves: [
        ['corsola', 'voltorb', 'mareep'],
        [{ unit: 'kingler', role: 'big' }, { unit: 'electabuzz', role: 'big' }, 'magnemite', 'tentacool'],
      ] },
      { waves: [
        ['chinchou', 'remoraid', 'qwilfish'],
        [{ unit: 'flaaffy', role: 'big' }, 'mareep', 'krabby'],
        [{ unit: 'tentacruel', role: 'big' }, { unit: 'seadra', role: 'big' }, 'corsola', 'voltorb'],
      ] },
      { waves: [
        ['magnemite', 'tentacool', 'voltorb'],
        [{ unit: 'tentacruel', role: 'big' }, 'qwilfish', 'elekid'],
        [{ unit: 'feraligatr', role: 'mini' }, { unit: 'electabuzz', role: 'big' }, { unit: 'lanturn', role: 'big' }, 'chinchou'],
      ] },
      { waves: [
        ['krabby', 'mareep', 'remoraid'],
        [{ unit: 'electabuzz', role: 'big' }, 'voltorb', 'corsola'],
        [{ unit: 'politoed', role: 'mini' }, { unit: 'magneton', role: 'big' }, { unit: 'octillery', role: 'big' }, 'magnemite'],
      ] },
    ] },
    { name: 'Lamp Room', zones: [
      { waves: [
        ['qwilfish', 'elekid', 'magnemite'],
        [{ unit: 'tentacruel', role: 'big' }, { unit: 'seadra', role: 'big' }, 'remoraid', 'chinchou'],
      ] },
      { waves: [
        ['voltorb', 'corsola', 'krabby'],
        [{ unit: 'electabuzz', role: 'big' }, 'magnemite', 'tentacool'],
        [{ unit: 'magneton', role: 'big' }, { unit: 'octillery', role: 'big' }, 'qwilfish', 'elekid'],
      ] },
      { waves: [
        ['remoraid', 'chinchou', 'elekid'],
        [{ unit: 'magneton', role: 'big' }, 'krabby', 'mareep'],
        [{ unit: 'politoed', role: 'mini' }, { unit: 'seadra', role: 'big' }, { unit: 'kingler', role: 'big' }, 'voltorb'],
      ] },
      { waves: [
        ['tentacool', 'magnemite', 'corsola'],
        [{ unit: 'seadra', role: 'big' }, 'elekid', 'qwilfish'],
        [{ unit: 'ampharos', boss: true }, 'mareep', 'krabby'],
      ] },
    ] },
  ],
};
