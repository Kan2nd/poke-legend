// Small bits of HTML shared by the battle HUD and the menus.
import { MOVES, categoryOf } from './content/moves.js';
import { typeSymbol, categorySymbol, CATEGORY_NAMES } from './symbols.js';
import { TYPE_COLORS } from './content/types.js';
import { ITEMS, RARITIES } from './content/items.js';

export const title = (word) => word[0].toUpperCase() + word.slice(1);
export const typeChips = (types) => types.map((t) => `<i class="type" style="--type:${TYPE_COLORS[t]}">${title(t)}</i>`).join('');
export const portrait = (unit) => `<img class="face" src="/sprites/${unit.dex}/portrait.png" alt="" draggable="false" loading="lazy">`;

// An egg spotted in its rarity's colour.
export const eggIcon = (color) => `<svg class="egg" viewBox="0 0 48 60" aria-hidden="true">
  <path d="M24 3C12 3 4 24 4 37a20 20 0 0 0 40 0C44 24 36 3 24 3Z" fill="#fbf5e4" stroke="#2a2f3d" stroke-width="3"/>
  <circle cx="17" cy="22" r="5" fill="${color}"/><circle cx="33" cy="33" r="7" fill="${color}"/><circle cx="15" cy="43" r="6" fill="${color}"/><circle cx="30" cy="14" r="3" fill="${color}"/><path class="crack" d="M6 31l7 4 5-7 6 8 7-9 5 7 7-4"/></svg>`;

// The move icon used at both sizes in battle and on the Team screen: the type's symbol on its
// colour, with a corner mark for physical, special or status. No picture of the move itself.
export function moveIcon(id) {
  const move = MOVES[id];
  const icon = document.createElement('span');
  icon.className = 'icon';
  icon.style.setProperty('--type', TYPE_COLORS[move.type]);
  const category = categoryOf(move);
  icon.title = `${move.name} (${title(move.type)}, ${CATEGORY_NAMES[category]})`;
  icon.innerHTML = `${typeSymbol(move.type)}${categorySymbol(category)}<b></b>`;
  return icon;
}

// An item on a tile in its rarity colour. An empty slot when there is no item.
export function itemTile(id, stars = 0) {
  if (!id) return '<span class="item-tile empty"></span>';
  const item = ITEMS[id];
  return `<span class="item-tile" style="--rarity:${RARITIES[item.rarity].color}" title="${item.name}">
    <img src="/items/${item.sprite}.png" alt="" draggable="false">${stars > 1 ? `<small>★${stars}</small>` : ''}</span>`;
}

// A wrapped sweet in the colour of its size, with the size on it.
export const candyIcon = (candy) => `<svg class="candy" viewBox="0 0 48 48" aria-hidden="true">
  <path d="M13 24 3 15v18ZM35 24l10-9v18Z" fill="${candy.color}" stroke="#2a2f3d" stroke-width="2.5" stroke-linejoin="round"/>
  <circle cx="24" cy="24" r="13" fill="${candy.color}" stroke="#2a2f3d" stroke-width="2.5"/>
  <path d="M16 20a9 9 0 0 1 8-6" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/>
  <text x="24" y="29" font-size="${candy.short.length > 1 ? 11 : 14}" font-weight="900" text-anchor="middle" fill="#fff" stroke="#2a2f3d" stroke-width="2.5" paint-order="stroke">${candy.short}</text></svg>`;
